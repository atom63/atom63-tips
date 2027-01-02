import { CopyButton } from '@atom63/ui-react'

/** A command to take away. */
export function Command({ of, children }: { of: string; children: string }) {
  return (
    <div className="command">
      <code>{children}</code>
      <CopyButton
        label={`Copy the command for ${of}`}
        size="icon-sm"
        successMessage="Command copied"
        value={children}
        variant="ghost"
      />
    </div>
  )
}
