import { Bell, Check, Keyboard, Languages, Monitor, Moon, PanelLeft, Sun } from 'lucide-react'
import { RadioGroup, Switch } from 'radix-ui'
import { PageHeader } from '@/components/shared'
import { accents, type Preferences } from '@/lib/preferences'
import { changeLanguage, languages, useLocale, type Language } from '@/lib/localization'

const appearances = [
  { value: 'dark', label: 'dark', icon: Moon },
  { value: 'light', label: 'light', icon: Sun },
  { value: 'system', label: 'system', icon: Monitor }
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
  const { t, language } = useLocale()
  return (
    <div className="page settings-page">
      <PageHeader title={t('settings')} description={t('settingsDescription')} />
      <section className="surface settings-section">
        <header className="settings-heading">
          <Monitor size={18} />
          <div>
            <h2>{t('appearance')}</h2>
            <p>{t('appearanceDescription')}</p>
          </div>
        </header>
        <RadioGroup.Root
          className="appearance-grid"
          aria-label={t('appearance')}
          value={prefs.appearance}
          onValueChange={(appearance) =>
            update({ appearance: appearance as Preferences['appearance'] })
          }
        >
          {appearances.map(({ value, label, icon: Icon }) => (
            <RadioGroup.Item
              key={value}
              value={value}
              aria-label={t('themeOption', { name: t(label) })}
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
                {t(label)}
                <RadioGroup.Indicator>
                  <Check size={14} />
                </RadioGroup.Indicator>
              </span>
            </RadioGroup.Item>
          ))}
        </RadioGroup.Root>
        <div className="settings-row">
          <div>
            <strong>{t('accentColor')}</strong>
            <small>{t('accentDescription')}</small>
          </div>
          <RadioGroup.Root
            className="accent-options"
            aria-label={t('accentColor')}
            value={prefs.accent}
            onValueChange={(accent) => update({ accent: accent as Preferences['accent'] })}
          >
            {accents.map((value) => (
              <RadioGroup.Item
                key={value}
                value={value}
                className={`accent-option accent-${value}`}
                aria-label={t('accentOption', { name: t(value) })}
                title={t(value)}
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
            <strong>{t('density')}</strong>
            <small>{t('densityDescription')}</small>
          </div>
          <RadioGroup.Root
            className="density-options"
            aria-label={t('density')}
            value={prefs.density}
            onValueChange={(density) => update({ density: density as Preferences['density'] })}
          >
            <RadioGroup.Item value="comfortable">{t('comfortable')}</RadioGroup.Item>
            <RadioGroup.Item value="compact">{t('compact')}</RadioGroup.Item>
          </RadioGroup.Root>
        </div>
        <div className="settings-row">
          <div>
            <strong>{t('collapseSidebar')}</strong>
            <small>{t('sidebarDescription')}</small>
          </div>
          <Switch.Root
            className="switch"
            aria-label={t('collapseSidebar')}
            checked={prefs.collapsed}
            onCheckedChange={(collapsed) => update({ collapsed })}
          >
            <Switch.Thumb />
          </Switch.Root>
        </div>
      </section>
      <section className="surface settings-section">
        <header className="settings-heading language-settings">
          <Languages size={18} />
          <div>
            <h2>{t('language')}</h2>
            <p>{t('languageDescription')}</p>
          </div>
          <RadioGroup.Root
            className="density-options language-options"
            value={language}
            aria-label={t('language')}
            onValueChange={(value) => changeLanguage(value as Language)}
          >
            {languages.map(({ value, label }) => (
              <RadioGroup.Item
                key={value}
                value={value}
                lang={value}
                dir={value === 'fa' ? 'rtl' : 'ltr'}
              >
                {label}
              </RadioGroup.Item>
            ))}
          </RadioGroup.Root>
        </header>
      </section>
      <section className="surface settings-section">
        <header className="settings-heading">
          <Bell size={18} />
          <div>
            <h2>{t('notifications')}</h2>
            <p>{t('notificationSettings')}</p>
          </div>
        </header>
        <div className="settings-row">
          <div>
            <strong>{t('followUpReminders')}</strong>
            <small>{t('followUpRemindersDescription')}</small>
          </div>
          <Switch.Root
            className="switch"
            aria-label={t('followUpReminders')}
            checked={prefs.notifications}
            onCheckedChange={(notifications) => update({ notifications })}
          >
            <Switch.Thumb />
          </Switch.Root>
        </div>
        <div className="settings-row">
          <div>
            <strong>{t('intelligenceAlerts')}</strong>
            <small>{t('intelligenceAlertsDescription')}</small>
          </div>
          <Switch.Root
            className="switch"
            aria-label={t('intelligenceAlerts')}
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
            <h2>{t('shortcuts')}</h2>
            <p>{t('shortcutsDescription')}</p>
          </div>
        </header>
        <div className="settings-row">
          <strong>{t('openCommand')}</strong>
          <kbd>{shortcut} K</kbd>
        </div>
        <div className="settings-row">
          <strong>
            <PanelLeft className="mirror-rtl" size={14} /> {t('toggleSidebar')}
          </strong>
          <kbd>{shortcut} J</kbd>
        </div>
        <div className="settings-row">
          <strong>{t('navigateWorkspace')}</strong>
          <kbd>{shortcut} 1–8</kbd>
        </div>
        <div className="settings-row">
          <strong>{t('closePanel')}</strong>
          <kbd>Esc</kbd>
        </div>
      </section>
    </div>
  )
}
