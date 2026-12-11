import '@fontsource-variable/nunito/index.css'
import '@fontsource-variable/space-grotesk/index.css'
import './portal/portal.css'
import { createRoot } from 'react-dom/client'
import { Gateway } from './portal/Gateway'
import { Workspace } from './portal/Workspace'
import { readIdentity, saveIdentity, type Identity } from './portal/session'
import { seedLabStore } from './state/labStore'

seedLabStore()
const identity = readIdentity()
const path = identity ? '/' + identity.role : '/'
if (location.pathname !== path) history.replaceState(null, '', path)

function enter(user: Identity) {
  saveIdentity(user)
  location.assign('/' + user.role)
}
function logout() {
  saveIdentity(undefined)
  location.replace('/')
}
createRoot(document.getElementById('root')!).render(
  identity ? <Workspace identity={identity} logout={logout} /> : <Gateway enter={enter} />
)
