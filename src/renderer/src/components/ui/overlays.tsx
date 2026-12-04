import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { ContextMenu, Dialog, DropdownMenu, Popover, Tooltip } from 'radix-ui'
import { Check, X } from 'lucide-react'
import { Button } from './button'
import { cn } from '@/lib/utils'
import { useLocale } from '@/lib/localization'

export function Tip({
  label,
  children,
  side = 'bottom',
  enabled = true
}: {
  label: string
  children: ReactElement
  side?: 'top' | 'right' | 'bottom' | 'left'
  enabled?: boolean
}): React.JSX.Element {
  const { direction } = useLocale()
  if (!enabled) return children
  const placement =
    direction === 'rtl' && side === 'right'
      ? 'left'
      : direction === 'rtl' && side === 'left'
        ? 'right'
        : side
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content className="tooltip" side={placement} sideOffset={7}>
          {label}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}

export function Menu({
  trigger,
  children,
  align = 'end',
  side = 'bottom'
}: {
  trigger: ReactElement
  children: ReactNode
  align?: 'start' | 'center' | 'end'
  side?: 'top' | 'right' | 'bottom' | 'left'
}): React.JSX.Element {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className="menu" align={align} side={side} sideOffset={6}>
          {children}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

export function MenuLabel({ children }: { children: ReactNode }): React.JSX.Element {
  return <DropdownMenu.Label className="menu-label">{children}</DropdownMenu.Label>
}

export function MenuItem({
  className,
  ...props
}: ComponentProps<typeof DropdownMenu.Item>): React.JSX.Element {
  return <DropdownMenu.Item className={cn('menu-item', className)} {...props} />
}

export function ChoiceMenu<T extends string>({
  value,
  options,
  onChange,
  trigger
}: {
  value: T
  options: readonly { value: T; label: string; lang?: string }[]
  onChange: (value: T) => void
  trigger: ReactElement
}): React.JSX.Element {
  return (
    <Menu trigger={trigger}>
      <DropdownMenu.RadioGroup value={value} onValueChange={(next) => onChange(next as T)}>
        {options.map((option) => (
          <DropdownMenu.RadioItem
            key={option.value}
            className="menu-item menu-radio"
            value={option.value}
          >
            <span lang={option.lang}>{option.label}</span>
            <DropdownMenu.ItemIndicator>
              <Check size={14} />
            </DropdownMenu.ItemIndicator>
          </DropdownMenu.RadioItem>
        ))}
      </DropdownMenu.RadioGroup>
    </Menu>
  )
}

export function RowMenu({
  children,
  actions
}: {
  children: ReactElement
  actions: { label: string; select: () => void }[]
}): React.JSX.Element {
  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger asChild>{children}</ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Content className="menu">
          {actions.map((action) => (
            <ContextMenu.Item className="menu-item" key={action.label} onSelect={action.select}>
              {action.label}
            </ContextMenu.Item>
          ))}
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  )
}

export function PanelPopover({
  trigger,
  children
}: {
  trigger: ReactElement
  children: ReactNode
}): React.JSX.Element {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content className="menu notification-popover" align="end" sideOffset={10}>
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  className,
  children,
  hideHeading = false,
  onCloseAutoFocus
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  className?: string
  children: ReactNode
  hideHeading?: boolean
  onCloseAutoFocus?: ComponentProps<typeof Dialog.Content>['onCloseAutoFocus']
}): React.JSX.Element {
  const { t } = useLocale()
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content
          className={cn('dialog-content', className)}
          onCloseAutoFocus={onCloseAutoFocus}
        >
          <div className={hideHeading ? 'sr-only' : 'dialog-heading'}>
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Description>{description}</Dialog.Description>
          </div>
          {children}
          {!hideHeading && (
            <Dialog.Close asChild>
              <Button
                variant="ghost"
                size="icon"
                className="dialog-close"
                aria-label={t('closeDialog')}
              >
                <X size={17} />
              </Button>
            </Dialog.Close>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
