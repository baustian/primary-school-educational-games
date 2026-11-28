import { Link } from 'react-router-dom'
import { Card, Page } from '../components/AccountUI'
import { CONTACT_EMAIL, SITE_NAME, SITE_URL } from '../data/site'

const UPDATED = '28 de noviembre de 2026'

function Section({ title, children }) {
  return (
    <section className="space-y-2">
      <h2 className="text-xl font-extrabold text-teal-700 font-nunito">{title}</h2>
      <div className="space-y-2 text-gray-700 font-nunito leading-relaxed">{children}</div>
    </section>
  )
}

export default function PrivacyPage() {
  const mail = (
    <a href={`mailto:${CONTACT_EMAIL}`} className="text-teal-700 underline">
      {CONTACT_EMAIL}
    </a>
  )

  return (
    <Page title="Política de privacidad" subtitle={`${SITE_NAME} · Última actualización: ${UPDATED}`}>
      <Card className="space-y-6">
        <p className="text-gray-700 font-nunito leading-relaxed">
          {SITE_NAME} ({SITE_URL}) es una plataforma gratuita de juegos educativos para chicos y chicas de la escuela
          primaria, sin publicidad y sin fines comerciales. Esta política explica qué datos guardamos, para qué y qué
          derechos tenés.
        </p>

        <Section title="Jugar sin cuenta">
          <p>
            Se puede jugar como invitado sin registrarse. En ese caso el nombre que escribas y el progreso de los juegos
            quedan guardados solamente en tu dispositivo (en el navegador) y no nos llegan a nosotros.
          </p>
        </Section>

        <Section title="Qué datos guardamos si creás una cuenta">
          <ul className="list-disc pl-6 space-y-1">
            <li>
              <strong>Datos de acceso:</strong> tu correo electrónico. Si ingresás con Google, también recibimos tu nombre
              y tu foto de perfil de Google. No recibimos tu contraseña de Google.
            </li>
            <li>
              <strong>Progreso en los juegos:</strong> qué juegos y actividades jugaste, cuándo, cuánto tiempo, los
              aciertos y los puntajes.
            </li>
            <li>
              <strong>Datos opcionales del perfil</strong>, solo si decidís completarlos: nombre y apellido, fecha de
              nacimiento, país, provincia, ciudad, escuela, grado, división, turno y el nombre del adulto responsable.
            </li>
          </ul>
        </Section>

        <Section title="Para qué los usamos">
          <ul className="list-disc pl-6 space-y-1">
            <li>Para que puedas ingresar y seguir tu progreso desde cualquier dispositivo.</li>
            <li>Para mostrarte tus estadísticas y, si un docente te tiene asignado, para que pueda acompañar tu aprendizaje.</li>
            <li>Para mejorar los juegos (por ejemplo, saber qué actividades resultan más difíciles).</li>
          </ul>
          <p>
            <strong>No vendemos ni compartimos tus datos con terceros, no mostramos publicidad y no los usamos con fines
            comerciales.</strong>
          </p>
        </Section>

        <Section title="Quién puede verlos">
          <ul className="list-disc pl-6 space-y-1">
            <li>Vos.</li>
            <li>Los docentes a los que el administrador del sitio te asignó (solo ven a sus alumnos asignados).</li>
            <li>El administrador del sitio.</li>
          </ul>
        </Section>

        <Section title="Dónde se guardan">
          <p>
            Los datos de las cuentas se guardan en <strong>Supabase</strong> (base de datos y autenticación) y el sitio se
            publica en <strong>Vercel</strong>. Ambos son proveedores de servicios en la nube que procesan los datos solo
            para hacer funcionar el sitio. Vercel Web Analytics registra estadísticas anónimas de visitas a las páginas,
            sin identificar a las personas.
          </p>
        </Section>

        <Section title="Chicos y chicas menores de edad">
          <p>
            La plataforma está pensada para chicos y chicas de primaria. Les pedimos que creen su cuenta con la ayuda y el
            permiso de su madre, padre o adulto responsable, que muchas veces usa su propio correo para la cuenta.
          </p>
        </Section>

        <Section title="Tus derechos">
          <p>
            Podés ver y corregir los datos de tu perfil en cualquier momento desde <Link to="/perfil" className="text-teal-700 underline">Mi perfil</Link>.
            Para pedir una copia de tus datos o que borremos tu cuenta y todo tu progreso, escribinos a {mail}.
          </p>
          <p className="text-sm text-gray-600">
            El titular de los datos personales tiene la facultad de ejercer el derecho de acceso a los mismos en forma
            gratuita a intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo al efecto, conforme
            lo establecido en el artículo 14, inciso 3 de la Ley N° 25.326. La AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA,
            en su carácter de Órgano de Control de la Ley N° 25.326, tiene la atribución de atender las denuncias y
            reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes
            en materia de protección de datos personales.
          </p>
        </Section>

        <Section title="Cambios y contacto">
          <p>
            Si cambiamos esta política, vamos a actualizar la fecha de arriba. Ante cualquier duda, escribinos a {mail}.
          </p>
        </Section>
      </Card>
    </Page>
  )
}
