// no topo, junto com os outros imports:
import { MetronomoTab } from './components/MetronomoTab'

// no type Tab, adicione 'metro':
type Tab =
  | 'home'
  | 'mapa'
  | 'caca'
  | 'oitavas'
  | 'caged'
  | 'penta'
  | 'bend'
  | 'legato'
  | 'campo'
  | 'modos'
  | 'backing'
  | 'worship'
  | 'metro'

// no array TABS:
const TABS: { id: Tab; label: string; fase: string }[] = [
  { id: 'home', label: 'Rotina', fase: '' },
  { id: 'mapa', label: 'Mapa', fase: 'F1' },
  { id: 'caca', label: 'Caça-notas', fase: 'F1' },
  { id: 'oitavas', label: 'Oitavas', fase: 'F1' },
  { id: 'caged', label: 'CAGED', fase: 'F1' },
  { id: 'penta', label: 'Penta', fase: 'F2' },
  { id: 'bend', label: 'Bend', fase: 'F3' },
  { id: 'legato', label: 'Legato', fase: 'F3' },
  { id: 'metro', label: 'Metrônomo', fase: 'F3' },
  { id: 'campo', label: 'Campo', fase: 'F4' },
  { id: 'modos', label: 'Modos', fase: 'F4' },
  { id: 'backing', label: 'Backing', fase: 'F2-4' },
  { id: 'worship', label: 'Worship', fase: 'F4' },
]

// no JSX, adicione:
{tab === 'metro' && <MetronomoTab />}
