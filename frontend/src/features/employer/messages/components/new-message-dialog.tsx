import * as React from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { MessageAdd01Icon, SentIcon } from '@hugeicons/core-free-icons'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectGroup, SelectItem } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { MESSAGE_CONTACTS, contactLabel } from '../data'

interface NewMessageDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onStart: (contactId: string, body: string) => void
}

const CANDIDATE_CONTACTS = MESSAGE_CONTACTS.filter((contact) => contact.kind === 'CANDIDATE')
const TEAM_CONTACTS = MESSAGE_CONTACTS.filter((contact) => contact.kind === 'TEAM')

export function NewMessageDialog({ open, onOpenChange, onStart }: NewMessageDialogProps) {
  const [contactId, setContactId] = React.useState(CANDIDATE_CONTACTS[0]?.id ?? '')
  const [body, setBody] = React.useState('')
  const contact = MESSAGE_CONTACTS.find((entry) => entry.id === contactId)

  function reset() {
    setContactId(CANDIDATE_CONTACTS[0]?.id ?? '')
    setBody('')
  }

  function handleOpenChange(next: boolean) {
    if (!next) reset()
    onOpenChange(next)
  }

  function submit() {
    const trimmed = body.trim()
    if (!trimmed || !contactId) return
    onStart(contactId, trimmed)
    handleOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-[10px] bg-[var(--neu-selected)] text-[var(--neu-accent-ink)] shadow-[var(--neu-shadow-raised-sm)]">
              <HugeiconsIcon icon={MessageAdd01Icon} strokeWidth={1.8} aria-hidden="true" className="size-4.5" />
            </span>
            <DialogTitle>New message</DialogTitle>
          </div>
          <DialogDescription>
            Start a candidate thread or ping your hiring team. Existing conversations stay together.
          </DialogDescription>
        </DialogHeader>

        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            submit()
          }}
        >
          <div className="grid gap-1.5">
            <Label htmlFor="new-message-contact">To</Label>
            <Select
              id="new-message-contact"
              value={contactId}
              onChange={(event) => setContactId(event.target.value)}
            >
              <SelectGroup label="Candidates">
                {CANDIDATE_CONTACTS.map((entry) => (
                  <SelectItem key={entry.id} value={entry.id}>
                    {contactLabel(entry)}
                  </SelectItem>
                ))}
              </SelectGroup>
              <SelectGroup label="Team">
                {TEAM_CONTACTS.map((entry) => (
                  <SelectItem key={entry.id} value={entry.id}>
                    {contactLabel(entry)}
                  </SelectItem>
                ))}
              </SelectGroup>
            </Select>
            {contact && (
              <p className="text-[11px] leading-4 text-[var(--muted-foreground)]">
                {contact.kind === 'CANDIDATE'
                  ? `${contact.role} · ${contact.email}`
                  : `${contact.email} · Internal hiring thread`}
              </p>
            )}
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="new-message-body">Message</Label>
            <Textarea
              id="new-message-body"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Write the first message…"
              className="min-h-28 resize-none"
              autoFocus
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!body.trim() || !contactId}>
              <HugeiconsIcon icon={SentIcon} strokeWidth={1.9} aria-hidden="true" className="size-4" />
              Send message
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
