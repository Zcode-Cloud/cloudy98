import { unstable_setRequestLocale, getTranslations } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth/admin';
import { listAdminUsers } from '@/lib/admin/queries';
import { AdminShell } from '@/components/admin/admin-shell';
import { FormError } from '@/components/admin/form-error';
import { createUser, updateUserRole } from '../actions';

export default async function AdminUsersPage({
  params: { locale },
  searchParams
}: {
  params: { locale: string };
  searchParams: { error?: string };
}) {
  unstable_setRequestLocale(locale);
  const admin = await requireAdmin(locale);
  const [t, users] = await Promise.all([getTranslations('admin'), listAdminUsers()]);
  const label = 'mb-2 block text-sm font-semibold text-slate-700';

  return (
    <AdminShell locale={locale} active="users" title={t('usersNav')} description={t('dashboardDescription')}>
      <FormError message={searchParams.error ? t(`errors.${searchParams.error}` as 'errors.generic') : undefined} />

      <section className="surface-card mb-8 p-5 sm:p-6">
        <h2 className="text-lg font-extrabold text-slate-950">{t('createUser')}</h2>
        <p className="mb-5 mt-1 text-sm text-slate-500">{t('createUserDescription')}</p>
        <form action={createUser} className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <input type="hidden" name="locale" value={locale} />
          <div>
            <label className={label} htmlFor="u_email">{t('email')} *</label>
            <input id="u_email" name="email" type="email" required autoComplete="off" className="field" />
          </div>
          <div>
            <label className={label} htmlFor="u_password">{t('password')} *</label>
            <input id="u_password" name="password" type="password" required minLength={8} autoComplete="new-password" className="field" />
          </div>
          <div>
            <label className={label} htmlFor="u_name">{t('fullName')}</label>
            <input id="u_name" name="full_name" className="field" />
          </div>
          <div>
            <label className={label} htmlFor="u_phone">{t('phone')}</label>
            <input id="u_phone" name="phone" type="tel" dir="ltr" className="field" />
          </div>
          <div>
            <label className={label} htmlFor="u_role">{t('role')}</label>
            <select id="u_role" name="role" defaultValue="CUSTOMER" className="field">
              <option value="CUSTOMER">{t('roles.customer')}</option>
              <option value="ADMIN">{t('roles.admin')}</option>
            </select>
          </div>
          <div className="flex items-end">
            <button type="submit" className="btn-primary w-full">{t('createUser')}</button>
          </div>
        </form>
      </section>

      {users.length === 0 ? (
        <div className="surface-card p-8 text-center text-sm text-slate-500">{t('noUsers')}</div>
      ) : (
        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4 text-start font-bold">{t('userEmail')}</th>
                  <th className="px-5 py-4 text-start font-bold">{t('fullName')}</th>
                  <th className="px-5 py-4 text-start font-bold">{t('phone')}</th>
                  <th className="px-5 py-4 text-start font-bold">{t('createdAt')}</th>
                  <th className="px-5 py-4 text-start font-bold">{t('role')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="px-5 py-4 font-semibold text-slate-800">{u.email}</td>
                    <td className="px-5 py-4 text-slate-600">{u.fullName ?? '—'}</td>
                    <td dir="ltr" className="px-5 py-4 text-slate-600">{u.phone ?? '—'}</td>
                    <td className="px-5 py-4 text-slate-500">{new Date(u.createdAt).toLocaleDateString('en-GB')}</td>
                    <td className="px-5 py-4">
                      <form action={updateUserRole} className="flex items-center gap-2">
                        <input type="hidden" name="locale" value={locale} />
                        <input type="hidden" name="id" value={u.id} />
                        <select name="role" defaultValue={u.role} className="field !py-2 !text-xs" aria-label={t('role')}>
                          <option value="CUSTOMER">{t('roles.customer')}</option>
                          <option value="ADMIN">{t('roles.admin')}</option>
                        </select>
                        <button type="submit" className="rounded-lg px-2.5 py-2 text-xs font-bold text-brand-700 transition-colors hover:bg-brand-50">
                          {t('setRole')}
                        </button>
                        {u.id === admin.id && <span className="text-xs text-slate-400">(you)</span>}
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
