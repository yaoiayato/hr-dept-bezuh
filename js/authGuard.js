// Подключается в admin.html ПЕРЕД script_admin.js
window.adminReady = (async function () {
    const sb = window.supabaseClient;
    const { data: { session } } = await sb.auth.getSession();

    if (!session) {
        window.location.href = 'index.html';
        return null;
    }

    const { data: profile, error } = await sb
        .from('users')
        .select('role')
        .eq('id', session.user.id)
        .maybeSingle();

    if (error || !profile || profile.role !== 'admin') {
        await sb.auth.signOut();
        window.location.href = 'index.html';
        return null;
    }

    return session;
})();
