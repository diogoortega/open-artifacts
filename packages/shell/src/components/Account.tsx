/**
 * Who is signed in to the cloud host, shared by the Shell's bar and the home page: the person's avatar (or initials)
 * with a small menu (name, email, Sign out), or "Sign in" for a link guest or an anonymous visitor. Only drawn in
 * cloud mode.
 *
 * Behind Cloudflare Access the host's sign-out cannot end Access's own session: the host answers with Access's logout
 * address, and Sign out goes there (the menu says so when `auth.me` names Access among the site's sign-ins).
 */

import { ExternalLink, LogIn, LogOut, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button, Dialog, Menu, MenuItem, MenuLabel, MenuSeparator, toast } from '@openartifactsai/ui';
import type { HomeCloud } from '../lib/cloud.ts';
import { accessLogoutOf, leavesSite, signInHref, signsInThroughAccess, siteLinks } from '../lib/cloud.ts';
import { forgetSiteAccountKeys } from '../lib/models-backend.ts';
import { forgetSiteAccountMediaKeys } from '../lib/media-backend.ts';
import { accountOf } from '../lib/site-models.ts';
import { avatarColor, initials } from '../lib/format.ts';
import { t } from '../lib/i18n.ts';
import { goToSite } from '../lib/portal.ts';
import { signOutSteps } from '../lib/sign-out.ts';

/**
 * Forgets the model keys the account kept in this browser (with `account`) first, whatever the host then answers,
 * then signs out on the cloud host (a same-origin `POST`) and loads the page again as whoever is left, or, behind
 * Cloudflare Access, goes to Access's logout address the host answered with (else the one `auth.me` named).
 */
export async function signOut(signOutUrl: string, account?: string): Promise<void> {
  await signOutSteps(signOutUrl, account, {
    // The media sources too (`lib/media-backend.ts`), before the model sources and the sign-out itself.
    forgetKeys: async (account) => {
      await forgetSiteAccountMediaKeys(account);
      await forgetSiteAccountKeys(account);
    },
    fetch: (url, init) => fetch(url, init),
    accessLogout: async () => (await whatMeSays()).accessLogout,
    go: (target) => {
      if (target) location.href = target;
      else location.reload();
    },
    failed: (error) => toast.add({ title: t('signOutFailed', { error }) }),
  });
}

let meAsked: Promise<{ access: boolean; accessLogout: string | null }> | null = null;

/** Whether the site signs people in through Cloudflare Access, and Access's logout address (`auth.me`, asked once per page). */
function whatMeSays(): Promise<{ access: boolean; accessLogout: string | null }> {
  meAsked ??= fetch('/api/open-artifacts.auth.me', { credentials: 'same-origin', cache: 'no-store' })
    .then((response) => (response.ok ? response.json() : null))
    .then((me: unknown) => ({ access: signsInThroughAccess(me), accessLogout: accessLogoutOf(me) }), () => ({ access: false, accessLogout: null }));
  return meAsked;
}

/** A round avatar: the person's picture, else their initials on a colour picked from their id. */
export function Avatar({ id, name, avatar, size = 28 }: { id: string; name: string; avatar?: string | undefined; size?: number }) {
  const [failed, setFailed] = useState(false);
  const style = { width: size, height: size, fontSize: Math.round(size * 0.4) };
  if (avatar && !failed) {
    return <img src={avatar} alt="" referrerPolicy="no-referrer" className="shrink-0 rounded-full bg-surface-2 object-cover" style={style} onError={() => setFailed(true)} />;
  }
  return (
    <span aria-hidden className="grid shrink-0 place-items-center rounded-full font-semibold text-white" style={{ ...style, background: avatarColor(`user${id}`) }}>
      {initials(name)}
    </span>
  );
}

/** Opens one of the site's links: a path here in this tab (a new one from a portal), another site's address in a new one. */
function openSiteLink(href: string, cloud: unknown): void {
  if (leavesSite(href, location.origin)) window.open(href, '_blank', 'noopener,noreferrer');
  else goToSite(href, cloud);
}

/** The account control: the signed-in person's menu (with the site's own links), or Sign in. */
export function Account({ cloud }: { cloud: Pick<HomeCloud, 'user' | 'signInUrl' | 'signOutUrl' | 'site'> }) {
  const user = cloud.user;
  const [profile, setProfile] = useState(false);
  const links = siteLinks(cloud.site, 'account-menu');
  const [access, setAccess] = useState(false);
  useEffect(() => {
    if (!user) return;
    let live = true;
    void whatMeSays().then((me) => live && setAccess(me.access));
    return () => {
      live = false;
    };
  }, [user]);
  if (!user) {
    const here = `${location.pathname}${location.search}`;
    return (
      <Button size="lg" variant="ghost" className="gap-1.5 px-2 font-normal" icon={<LogIn className="size-4" />} onClick={() => goToSite(signInHref(cloud.signInUrl, here, location.origin, location.hash), cloud)}>
        <span className="max-sm:hidden">{t('signIn')}</span>
      </Button>
    );
  }
  return (
    <>
    <Menu
      align="end"
      trigger={
        <button
          type="button"
          aria-label={t('accountOf', { name: user.name })}
          title={user.email ? `${user.name} · ${user.email}` : user.name}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full outline-none hover:bg-hover focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-accent data-[popup-open]:bg-hover"
        >
          <Avatar id={user.id} name={user.name} avatar={user.avatar} size={26} />
        </button>
      }
    >
      <MenuLabel>
        <span className="flex max-w-64 items-center gap-2.5 py-0.5">
          <Avatar id={user.id} name={user.name} avatar={user.avatar} size={32} />
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-medium text-fg">{user.name}</span>
            {user.email ? <span className="block truncate text-xs">{user.email}</span> : null}
          </span>
        </span>
      </MenuLabel>
      <MenuSeparator />
      <MenuItem icon={<UserRound className="size-3.5" />} onSelect={() => setProfile(true)}>{t('profileTitle')}</MenuItem>
      {links.map((link) => (
        <MenuItem key={`${link.label} ${link.href}`} icon={<ExternalLink className="size-3.5" />} onSelect={() => openSiteLink(link.href, cloud)}>
          {link.label}
        </MenuItem>
      ))}
      {links.length > 0 ? <MenuSeparator /> : null}
      <MenuItem icon={<LogOut className="size-3.5" />} onSelect={() => void signOut(cloud.signOutUrl, accountOf(cloud.user))}>
        {access ? t('signOutAccess') : t('signOut')}
      </MenuItem>
    </Menu>
    {profile && <Profile user={user} access={access} close={() => setProfile(false)} />}
    </>
  );
}

function Profile({ user, access, close }: { user: NonNullable<HomeCloud['user']>; access: boolean; close: () => void }) {
  const [name, setName] = useState(user.name);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  async function save() {
    if (saving || !name.trim()) return;
    setSaving(true);
    try {
      const result = await fetch('/api/open-artifacts.auth.profile', {
        method: 'POST', credentials: 'same-origin', redirect: 'error',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }),
      });
      if (!result.ok || !(await result.json()).name) throw new Error();
      location.reload();
    } catch {
      setFailed(true);
      setSaving(false);
    }
  }
  return (
    <Dialog open onOpenChange={(open) => { if (!open && !saving) close(); }} title={t('profileTitle')} className="w-[min(400px,calc(100vw-2rem))] text-sm">
      <form className="flex flex-col gap-5 pt-3" onSubmit={(event) => { event.preventDefault(); void save(); }}>
        <div className="flex items-center gap-3">
          <Avatar id={user.id} name={name.trim() || user.name} avatar={user.avatar} size={40} />
          <div className="min-w-0">
            <div className="truncate font-medium">{user.email}</div>
            {access && <div className="text-xs text-muted">{t('profileAccess')}</div>}
          </div>
        </div>
        <label className="flex flex-col gap-2 font-medium">
          {t('profileName')}
          <input required maxLength={64} value={name} disabled={saving} onChange={(event) => { setName(event.target.value); setFailed(false); }}
            className="rounded-lg border border-border bg-surface px-3 py-2 font-normal text-fg focus:outline-accent" />
        </label>
        {failed && <div role="alert">{t('profileError')}</div>}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" disabled={saving} onClick={close}>{t('cancel')}</Button>
          <Button type="submit" disabled={saving || !name.trim() || name.trim() === user.name}>{t('save')}</Button>
        </div>
      </form>
    </Dialog>
  );
}
