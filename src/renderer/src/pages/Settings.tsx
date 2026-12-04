import { Bell, Check, Keyboard, Monitor, Moon, PanelLeft, Sun } from 'lucide-react'
import { RadioGroup, Switch } from 'radix-ui'
import { PageHeader } from '@/components/shared'
import { accents, type Preferences } from '@/lib/preferences'

const appearances = [
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'system', label: 'System', icon: Monitor }
] as const
export function Settings({
  prefs,
  update,
  shortcut
}: {
  prefs: Preferences
  update: (next: Partial<Preferences>) => void
  shortcut: string
}): React.JSX.Element {
  return (
    <div className="page settings-page">
      <PageHeader title="Settings" description="Personalize how Aseman Studio looks and behaves." />
      <section className="surface settings-section">
        <header className="settings-heading">
          <Monitor size={18} />
          <div>
            <h2>Appearance</h2>
            <p>Choose a theme, accent, and spacing for this device.</p>
          </div>
        </header>
        <RadioGroup.Root
          className="appearance-grid"
          aria-label="Appearance"
          value={prefs.appearance}
          onValueChange={(appearance) =>
            update({ appearance: appearance as Preferences['appearance'] })
          }
        >
          {appearances.map(({ value, label, icon: Icon }) => (
            <RadioGroup.Item
              key={value}
              value={value}
              aria-label={`${label} appearance`}
              className="appearance-option"
            >
              <span className={`theme-preview theme-preview-${value}`} aria-hidden="true">
                <i />
                <span>
                  <b />
                  <b />
                  <b />
                </span>
              </span>
              <span className="appearance-caption">
                <Icon size={15} />
                {label}
                <RadioGroup.Indicator>
                  <Check size={14} />
                </RadioGroup.Indicator>
              </span>
            </RadioGroup.Item>
          ))}
        </RadioGroup.Root>
        <div className="settings-row">
          <div>
            <strong>Accent color</strong>
            <small>Used for selected controls and chart highlights.</small>
          </div>
          <RadioGroup.Root
            className="accent-options"
            aria-label="Accent color"
            value={prefs.accent}
            onValueChange={(accent) => update({ accent: accent as Preferences['accent'] })}
          >
            {accents.map(({ value, label }) => (
              <RadioGroup.Item
                key={value}
                value={value}
                className={`accent-option accent-${value}`}
                aria-label={`${label} accent`}
                title={label}
              >
                <RadioGroup.Indicator>
                  <Check size={14} />
                </RadioGroup.Indicator>
              </RadioGroup.Item>
            ))}
          </RadioGroup.Root>
        </div>
        <div className="settings-row">
          <div>
            <strong>Interface density</strong>
            <small>Adjust the spacing in tables and lists.</small>
          </div>
          <RadioGroup.Root
            className="density-options"
            aria-label="Interface density"
            value={prefs.density}
            onValueChange={(density) => update({ density: density as Preferences['density'] })}
          >
            <RadioGroup.Item value="comfortable">Comfortable</RadioGroup.Item>
            <RadioGroup.Item value="compact">Compact</RadioGroup.Item>
          </RadioGroup.Root>
        </div>
        <div className="settings-row">
          <div>
            <strong>Collapse sidebar</strong>
            <small>Show navigation icons only.</small>
          </div>
          <Switch.Root
            className="switch"
            aria-label="Collapse sidebar"
            checked={prefs.collapsed}
            onCheckedChange={(collapsed) => update({ collapsed })}
          >
            <Switch.Thumb />
          </Switch.Root>
        </div>
      </section>
      <section className="surface settings-section">
        <header className="settings-heading">
          <Bell size={18} />
          <div>
            <h2>Notifications</h2>
            <p>Choose what appears in your notification center.</p>
          </div>
        </header>
        <div className="settings-row">
          <div>
            <strong>Follow-up reminders</strong>
            <small>Show customer follow-ups that are due.</small>
          </div>
          <Switch.Root
            className="switch"
            aria-label="Follow-up reminders"
            checked={prefs.notifications}
            onCheckedChange={(notifications) => update({ notifications })}
          >
            <Switch.Thumb />
          </Switch.Root>
        </div>
        <div className="settings-row">
          <div>
            <strong>Intelligence alerts</strong>
            <small>Show conversations that need attention.</small>
          </div>
          <Switch.Root
            className="switch"
            aria-label="Intelligence alerts"
            checked={prefs.insightNotifications}
            onCheckedChange={(insightNotifications) => update({ insightNotifications })}
          >
            <Switch.Thumb />
          </Switch.Root>
        </div>
      </section>
      <section className="surface settings-section shortcuts-section">
        <header className="settings-heading">
          <Keyboard size={18} />
          <div>
            <h2>Keyboard shortcuts</h2>
            <p>Move through the workspace from your keyboard.</p>
          </div>
        </header>
        <div className="settings-row">
          <strong>Open command palette</strong>
          <kbd>{shortcut} K</kbd>
        </div>
        <div className="settings-row">
          <strong>
            <PanelLeft size={14} /> Toggle sidebar
          </strong>
          <kbd>{shortcut} J</kbd>
        </div>
        <div className="settings-row">
          <strong>Navigate to a workspace view</strong>
          <kbd>{shortcut} 1–7</kbd>
        </div>
        <div className="settings-row">
          <strong>Close the open panel or menu</strong>
          <kbd>Esc</kbd>
        </div>
      </section>
    </div>
  )
}
