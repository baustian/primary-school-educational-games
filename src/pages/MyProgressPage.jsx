import { useAuth } from '../hooks/useAuth'
import { Page } from '../components/AccountUI'
import ProgressReport from '../components/progress/ProgressReport'

export default function MyProgressPage() {
  const { user, displayName } = useAuth()
  return (
    <Page wide title={`📈 Mi progreso`} subtitle={`¡Hola ${displayName}! Así vas en los juegos.`}>
      <ProgressReport userId={user.id} />
    </Page>
  )
}
