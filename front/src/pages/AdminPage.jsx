import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { fetchUtilisateurs } from '../api';

export default function AdminPage() {
  const { user, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetchUtilisateurs()
      .then(data => { if (mounted) setUsers(Array.isArray(data) ? data : []); })
      .catch(err => console.error('fetchUtilisateurs', err))
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <div className="flex items-center gap-4">
          <div className="text-sm text-muted">{user?.email}</div>
          <button onClick={logout} className="px-3 py-2 rounded bg-slate-200">Logout</button>
        </div>
      </div>

      <section className="rounded border p-4">
        <h2 className="font-semibold mb-3">Utilisateurs</h2>
        {loading ? (
          <div>Chargement...</div>
        ) : users.length === 0 ? (
          <div>Aucun utilisateur.</div>
        ) : (
          <table className="w-full table-fixed border-collapse">
            <thead>
              <tr className="text-left">
                <th className="p-2">ID</th>
                <th className="p-2">Email</th>
                <th className="p-2">Nom</th>
                <th className="p-2">Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="border-t">
                  <td className="p-2">{u.id}</td>
                  <td className="p-2">{u.email}</td>
                  <td className="p-2">{u.prenom} {u.nom}</td>
                  <td className="p-2">{u.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
