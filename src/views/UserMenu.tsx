import type { User } from '../lib/users'

type Props = { users: User[]; userId: string; onSelect: (id: string) => void; onAdd: (name: string) => void }

const ADD = '__add__'

export function UserMenu({ users, userId, onSelect, onAdd }: Props) {
  function change(e: React.ChangeEvent<HTMLSelectElement>) {
    if (e.target.value !== ADD) return onSelect(e.target.value)
    const name = window.prompt('Name des neuen Benutzers:')?.trim()
    if (!name) return
    if (users.some((u) => u.name.toLowerCase() === name.toLowerCase())) return
    onAdd(name)
  }

  return (
    <select className="user" value={userId} onChange={change} aria-label="Benutzer">
      {users.map((u) => (
        <option key={u.id} value={u.id}>👤 {u.name}</option>
      ))}
      <option value={ADD}>➕ Benutzer hinzufügen…</option>
    </select>
  )
}
