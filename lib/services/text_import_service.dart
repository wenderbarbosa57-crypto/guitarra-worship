import '../models/sermon.dart';
import 'bible_books.dart';

class TextImportService {
  /// Lista de abreviações/nomes de livros para reconhecer referências no texto.
  static const List<String> _bookPatterns = [
    'Gênesis', 'Genesis', 'Gn', 'Êxodo', 'Exodo', 'Ex',
    'Levítico', 'Levitico', 'Lv', 'Números', 'Numeros', 'Nm',
    'Deuteronômio', 'Deuteronomio', 'Dt', 'Josué', 'Josue', 'Js',
    'Juízes', 'Juizes', 'Jz', 'Rute', 'Rt', '1 Samuel', '1Sm', '2 Samuel', '2Sm',
    '1 Reis', '1Rs', '2 Reis', '2Rs', '1 Crônicas', '1 Crônicas', '1Cr',
    '2 Crônicas', '2Cr', 'Esdras', 'Ed', 'Neemias', 'Ne', 'Ester', 'Et',
    'Jó', 'Jo', 'Salmos', 'Salmo', 'Sl', 'Provérbios', 'Proverbios', 'Pv',
    'Eclesiastes', 'Ec', 'Cantares', 'Ct', 'Isaías', 'Isaias', 'Is',
    'Jeremias', 'Jr', 'Lamentações', 'Lamentacoes', 'Lm', 'Ezequiel', 'Ez',
    'Daniel', 'Dn', 'Oséias', 'Oseias', 'Os', 'Joel', 'Jl', 'Amós', 'Amos', 'Am',
    'Obadias', 'Ob', 'Jonas', 'Jn', 'Miqueias', 'Mq', 'Naum', 'Na',
    'Habacuque', 'Hc', 'Sofonias', 'Sf', 'Ageu', 'Ag', 'Zacarias', 'Zc',
    'Malaquias', 'Ml', 'Mateus', 'Mt', 'Marcos', 'Mc', 'Lucas', 'Lc',
    'João', 'Joao', 'Atos', 'At', 'Romanos', 'Rm', '1 Coríntios', '1 Corintios', '1Co',
    '2 Coríntios', '2 Corintios', '2Co', 'Gálatas', 'Galatas', 'Gl',
    'Efésios', 'Efesios', 'Ef', 'Filipenses', 'Fp', 'Colossenses', 'Cl',
    '1 Tessalonicenses', '1Ts', '2 Tessalonicenses', '2Ts',
    '1 Timóteo', '1 Timoteo', '1Tm', '2 Timóteo', '2 Timoteo', '2Tm',
    'Tito', 'Tt', 'Filemom', 'Fm', 'Hebreus', 'Hb', 'Tiago', 'Tg',
    '1 Pedro', '1Pe', '2 Pedro', '2Pe', '1 João', '1 Joao', '1Jo',
    '2 João', '2 Joao', '2Jo', '3 João', '3 Joao', '3Jo',
    'Judas', 'Jd', 'Apocalipse', 'Ap',
  ];

  /// Regex para encontrar referências bíblicas no texto.
  /// Ex: "Atos 16:22-34", "João 3:16", "Rm 8:28", "1 Co 13:4"
  static RegExp get _refRegex {
    final escaped = _bookPatterns
        .map((b) => RegExp.escape(b))
        .toList()
      ..sort((a, b) => b.length.compareTo(a.length));
    final books = escaped.join('|');
    return RegExp(
      '\\b($books)\\s+(\\d+):(\\d+)(?:[-–](\\d+))?',
      caseSensitive: false,
    );
  }

  /// Converte uma referência encontrada no texto em label padronizado.
  String? _normalizeRefFromMatch(RegExpMatch m) {
    final rawBook = m.group(1)!.trim();
    final canonical = _canonicalBookName(rawBook);
    if (canonical == null) return null;
    final chapter = m.group(2)!;
    final start = m.group(3)!;
    final end = m.group(4);
    return end == null
        ? '$canonical $chapter:$start'
        : '$canonical $chapter:$start-$end';
  }

  String? _canonicalBookName(String raw) {
    final target = raw.toLowerCase().replaceAll('.', '').replaceAll(' ', '');
    for (final name in BibleBooks.namesPt) {
      final norm = name.toLowerCase().replaceAll('.', '').replaceAll(' ', '');
      if (norm == target) return name;
    }
    // Tenta abreviação comum do mapa
    final api = BibleBooks.toApiBook(raw);
    if (api != null) {
      // procura nome cujo toApiBook coincida
      for (final name in BibleBooks.namesPt) {
        if (BibleBooks.toApiBook(name) == api) return name;
      }
    }
    return null;
  }

  /// Extrai todas as referências bíblicas de um trecho.
  List<String> extractReferences(String text) {
    final refs = <String>[];
    final regex = _refRegex;
    for (final m in regex.allMatches(text)) {
      final r = _normalizeRefFromMatch(m);
      if (r != null && !refs.contains(r)) refs.add(r);
    }
    return refs;
  }

  /// Remove as referências bíblicas do texto (para não repetir nas anotações).
  String stripReferences(String text) {
    return text.replaceAll(_refRegex, '').replaceAll(RegExp(r'\s{2,}'), ' ').trim();
  }

  /// Analisa um texto livre e devolve um esboço Sermon preenchido.
  Sermon parse(String rawText) {
    final lines = rawText
        .replaceAll('\r\n', '\n')
        .split('\n')
        .map((l) => l.trimRight())
        .toList();

    String title = 'Esboço importado';
    String baseText = '';
    final topics = <Topic>[];

    Topic? currentTopic;
    Topic? currentSubtopic;
    final currentNotes = <String>[];
    final currentSubNotes = <String>[];

    void flushNotes() {
      if (currentSubtopic != null) {
        currentSubtopic!.notes = currentSubNotes.join('\n').trim();
        currentSubNotes.clear();
      } else if (currentTopic != null) {
        currentTopic!.notes = currentNotes.join('\n').trim();
        currentNotes.clear();
      }
    }

    // Padrões de título de tópico
    final topicRegex = RegExp(
      r'^(?:(?:#+)\s*)?(?:(?:t[óo]pico|ponto|divis[ãa]o)\s*\d*\s*[:\-–]?\s*)?(?:(\d+)[\.\)\-–]\s*|([IVX]+)[\.\)\-–]\s*|([A-ZÁÉÍÓÚÂÊÔÃÕÇ][A-ZÁÉÍÓÚÂÊÔÃÕÇ\s\d:]{2,}))(.+)$',
      caseSensitive: false,
    );

    // Padrão de subtópico: "- ", "• ", "* ", "a) ", "a. "
    final subRegex = RegExp(r'^(\s*)(?:[-•*]\s+|([a-z])[\)\.]\s+)(.+)$');

    // Tema/Texto base explícitos
    final titleRegex = RegExp(r'^(?:tema|t[íi]tulo)\s*[:\-–]\s*(.+)$', caseSensitive: false);
    final baseRegex = RegExp(r'^(?:texto\s*base|base\s*b[íi]blica|base)\s*[:\-–]\s*(.+)$', caseSensitive: false);

    bool foundTitle = false;

    for (var idx = 0; idx < lines.length; idx++) {
      final line = lines[idx];
      final trimmed = line.trim();
      if (trimmed.isEmpty) {
        // linha vazia: encerra bloco de anotação atual? mantém, mas adiciona quebra
        if (currentSubtopic != null && currentSubNotes.isNotEmpty) {
          currentSubNotes.add('');
        } else if (currentTopic != null && currentNotes.isNotEmpty) {
          currentNotes.add('');
        }
        continue;
      }

      // Tema explícito
      final mt = titleRegex.firstMatch(trimmed);
      if (mt != null && !foundTitle) {
        title = mt.group(1)!.trim();
        foundTitle = true;
        continue;
      }

      // Texto base explícito
      final mb = baseRegex.firstMatch(trimmed);
      if (mb != null && baseText.isEmpty) {
        baseText = mb.group(1)!.trim();
        continue;
      }

      // Título com '#'
      if (trimmed.startsWith('#') && !foundTitle) {
        title = trimmed.replaceFirst(RegExp(r'^#+\s*'), '').trim();
        foundTitle = true;
        continue;
      }

      // Subtópico (precisa estar indentado ou começar com marcador)
      final ms = subRegex.firstMatch(line);
      if (ms != null && currentTopic != null) {
        flushNotes();
        final subTitle = ms.group(3)!.trim();
        final subRefs = extractReferences(subTitle);
        final cleanSub = stripReferences(subTitle);
        currentSubtopic = Topic(title: cleanSub.isEmpty ? subTitle : cleanSub);
        if (subRefs.isNotEmpty) {
          currentSubtopic.bibleReference = subRefs.join('; ');
        }
        currentTopic.subtopics.add(currentSubtopic);
        continue;
      }

      // Tópico numerado (1. / I. / TÓPICO ...)
      final numTopic = RegExp(r'^(\d+)[\.\)]\s+(.+)$').firstMatch(trimmed);
      final romanTopic = RegExp(r'^([IVX]+)[\.\)]\s+(.+)$').firstMatch(trimmed);
      final namedTopic = RegExp(r'^(?:t[óo]pico|ponto|divis[ãa]o)\s*\d*\s*[:\-–]?\s*(.+)$', caseSensitive: false).firstMatch(trimmed);
      final upperTopic = RegExp(r'^[A-ZÁÉÍÓÚÂÊÔÃÕÇ][A-ZÁÉÍÓÚÂÊÔÃÕÇ\s\d:]{3,}$').hasMatch(trimmed);

      String? topicTitle;
      if (numTopic != null) topicTitle = numTopic.group(2)!.trim();
      if (romanTopic != null) topicTitle = romanTopic.group(2)!.trim();
      if (namedTopic != null) topicTitle = namedTopic.group(1)!.trim();
      if (upperTopic) topicTitle = trimmed;

      if (topicTitle != null && topicTitle.isNotEmpty) {
        flushNotes();
        currentSubtopic = null;
        final refs = extractReferences(topicTitle);
        final cleanTitle = stripReferences(topicTitle);
        currentTopic = Topic(title: cleanTitle.isEmpty ? topicTitle : cleanTitle);
        if (refs.isNotEmpty) currentTopic.bibleReference = refs.join('; ');
        topics.add(currentTopic);
        continue;
      }

      // Se ainda não há título, a primeira linha vira título
      if (!foundTitle && currentTopic == null) {
        title = trimmed;
        foundTitle = true;
        continue;
      }

      // Caso contrário é anotação do tópico/subtópico atual
      if (currentSubtopic != null) {
        currentSubNotes.add(trimmed);
      } else if (currentTopic != null) {
        currentNotes.add(trimmed);
      } else {
        // texto antes do primeiro tópico: anotação geral
        baseText = baseText.isEmpty ? trimmed : '$baseText\n$trimmed';
      }
    }

    flushNotes();

    // Se não houve tópicos identificados, cria um único tópico com todo o texto restante
    if (topics.isEmpty) {
      final all = lines.join('\n').trim();
      if (all.isNotEmpty) {
        topics.add(Topic(title: 'Mensagem', notes: stripReferences(all)));
      }
    }

    // Se o título ainda for o padrão e houver texto base com referência, usa o título da primeira linha
    if (title == 'Esboço importado' && lines.isNotEmpty) {
      final first = lines.firstWhere((l) => l.trim().isNotEmpty, orElse: () => '');
      if (first.isNotEmpty) title = first.trim();
    }

    return Sermon(
      id: DateTime.now().millisecondsSinceEpoch.toString(),
      title: title,
      baseText: baseText,
      sermonType: 'tematico',
      topics: topics,
      date: '',
      status: 'rascunho',
    );
  }
}
