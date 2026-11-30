import { useState } from 'react'
import { Button } from '@chakra-ui/react'
import { useWorkspace } from '../../../app/workspace'
import PageHeading from '../../../components/ui/PageHeading'
import PaletteSettings from '../components/PaletteSettings'
export default function SettingsPage() {
  const { preferences, setPreferences } = useWorkspace()
  const [saved, setSaved] = useState(false)
  const [draft, setDraft] = useState(preferences)
  return <><PageHeading eyebrow="MAKE IT FEEL LIKE YOU" title="Settings" description="A few small adjustments for a better workspace." />
    <section className="settings-section"><div className="settings-intro"><h2>Appearance</h2><p>Set the mood for your workspace.</p></div><div className="settings-panel"><PaletteSettings value={draft.palette ?? 'midnight'} onChange={(palette) => { setDraft({ ...draft, palette }); setSaved(false) }} /><div className="setting-row"><div><h3>Workspace theme</h3><p>Midnight, with a little spark of lime.</p></div><span className="theme-chip"><span /> Midnight</span></div><div className="theme-preview"><div className="preview-sidebar" /><div className="preview-body"><i /><div><i /><i /><i /></div></div><span>✓ Active theme</span></div><Toggle title="Compact layout" description="Keep content closer together." checked={draft.compact} onChange={() => { setDraft({ ...draft, compact: !draft.compact }); setSaved(false) }} /></div></section>
    <section className="settings-section"><div className="settings-intro"><h2>Preferences</h2><p>The little things that help you focus.</p></div><div className="settings-panel"><Toggle title="Notification preference" description="Saved for future notifications. Mock only." checked={draft.notifications} onChange={() => { setDraft({ ...draft, notifications: !draft.notifications }); setSaved(false) }} /></div></section>
    <section className="settings-section"><div className="settings-intro"><h2>About Nexspace</h2><p>A space to make things happen.</p></div><div className="settings-panel about-panel"><div className="brand-mark">n</div><div><h3>Nexspace <span className="version">v1.0.0</span></h3><p>Electron {window.nexspace?.versions.electron ?? 'preview'} · React · Chakra UI</p><p>Interface mock · stored on this device</p></div></div></section>
    <div className="form-actions"><span role="status" className="save-status">{saved ? '✓ Preferences saved on this device' : ''}</span><Button onClick={() => { setPreferences(draft); setSaved(true) }}>Save changes</Button></div>
  </>
}
function Toggle({ title, description, checked, onChange }: { title: string; description: string; checked: boolean; onChange: () => void }) {
  return <div className="setting-row"><div><h3>{title}</h3><p>{description}</p></div><button type="button" role="switch" aria-checked={checked} aria-label={title} className={`toggle ${checked ? 'on' : ''}`} onClick={onChange}><span /></button></div>
}

