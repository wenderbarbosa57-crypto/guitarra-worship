import 'package:flutter/material.dart';
import 'package:file_picker/file_picker.dart';
import 'dart:io';
import '../models/sermon.dart';
import '../services/text_import_service.dart';
import '../services/storage_service.dart';

class ImportScreen extends StatefulWidget {
  const ImportScreen({super.key});

  @override
  State<ImportScreen> createState() => _ImportScreenState();
}

class _ImportScreenState extends State<ImportScreen> {
  final _textCtrl = TextEditingController();
  final _importService = TextImportService();
  final _storage = StorageService();
  Sermon? _preview;

  @override
  void dispose() {
    _textCtrl.dispose();
    super.dispose();
  }

  Future<void> _pickFile() async {
    try {
      final result = await FilePicker.platform.pickFiles(
        type: FileType.custom,
        allowedExtensions: ['txt', 'md', 'text'],
        withData: true,
      );
      if (result == null || result.files.isEmpty) return;
      final file = result.files.first;
      String content;
      if (file.bytes != null) {
        content = String.fromCharCodes(file.bytes!);
      } else if (file.path != null) {
        content = await File(file.path!).readAsString();
      } else {
        return;
      }
      setState(() {
        _textCtrl.text = content;
        _preview = null;
      });
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Erro ao ler arquivo: $e')),
        );
      }
    }
  }

  void _analyze() {
    final raw = _textCtrl.text.trim();
    if (raw.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Cole o texto ou selecione um arquivo primeiro.')),
      );
      return;
    }
    final parsed = _importService.parse(raw);
    setState(() => _preview = parsed);
  }

  Future<void> _save() async {
    final preview = _preview;
    if (preview == null) return;
    final all = await _storage.loadSermons();
    all.add(preview);
    await _storage.saveSermons(all);
    if (mounted) {
      Navigator.pop(context, preview);
    }
  }

  @override
  Widget build(BuildContext context) {
    final isWide = MediaQuery.of(context).size.width >= 700;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Importar de texto'),
        actions: [
          if (_preview != null)
            Padding(
              padding: const EdgeInsets.only(right: 8),
              child: FilledButton.icon(
                onPressed: _save,
                icon: const Icon(Icons.save),
                label: const Text('Salvar esboço'),
              ),
            ),
        ],
      ),
      body: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 1000),
          child: ListView(
            padding: const EdgeInsets.all(20),
            children: [
              const Text(
                'Cole o texto do seu bloco de notas abaixo ou selecione um arquivo .txt / .md. '
                'O app vai tentar separar automaticamente o tema, texto base, tópicos, subtópicos e anotações.',
                style: TextStyle(color: Colors.white70, height: 1.4),
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  OutlinedButton.icon(
                    onPressed: _pickFile,
                    icon: const Icon(Icons.folder_open),
                    label: const Text('Escolher arquivo'),
                  ),
                  const SizedBox(width: 12),
                  FilledButton.icon(
                    onPressed: _analyze,
                    icon: const Icon(Icons.auto_awesome),
                    label: const Text('Analisar texto'),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              TextField(
                controller: _textCtrl,
                maxLines: 18,
                minLines: 10,
                decoration: const InputDecoration(
                  labelText: 'Texto do bloco de notas',
                  alignLabelWithHint: true,
                ),
              ),
              if (_preview != null) ...[
                const SizedBox(height: 24),
                const Text(
                  'Pré-visualização',
                  style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 8),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Tema: ${_preview!.title}',
                            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                        if (_preview!.baseText.isNotEmpty) ...[
                          const SizedBox(height: 6),
                          Text('Texto base: ${_preview!.baseText}',
                              style: const TextStyle(color: Colors.white70)),
                        ],
                        const SizedBox(height: 12),
                        Text('Tópicos detectados: ${_preview!.topics.length}',
                            style: const TextStyle(fontWeight: FontWeight.w600)),
                        const SizedBox(height: 8),
                        ..._preview!.topics.asMap().entries.map((e) {
                          final t = e.value;
                          return Padding(
                            padding: const EdgeInsets.only(bottom: 10),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text('${e.key + 1}. ${t.title}',
                                    style: const TextStyle(fontWeight: FontWeight.w600)),
                                if (t.bibleReference.isNotEmpty)
                                  Text('   Ref: ${t.bibleReference}',
                                      style: const TextStyle(color: Color(0xFF9BC2FF))),
                                if (t.notes.isNotEmpty)
                                  Padding(
                                    padding: const EdgeInsets.only(left: 12, top: 4),
                                    child: Text(t.notes,
                                        style: const TextStyle(color: Colors.white70)),
                                  ),
                                for (final s in t.subtopics)
                                  Padding(
                                    padding: const EdgeInsets.only(left: 16, top: 4),
                                    child: Text('• ${s.title}${s.notes.isNotEmpty ? ' — ${s.notes}' : ''}',
                                        style: const TextStyle(color: Colors.white60)),
                                  ),
                              ],
                            ),
                          );
                        }),
                      ],
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
