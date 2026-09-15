import { useState, useEffect } from 'react'
import { Search, User, Mail, Calendar, LogIn, ChevronLeft, ChevronRight, Loader2, Download } from 'lucide-react'
import { AdminLayout } from './Dashboard'
import api from '../../utils/api'
import * as XLSX from 'xlsx'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const res = await api.get('/admin/users')
      setUsers(res.data)
      setError(null)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch users')
    } finally {
      setLoading(false)
    }
  }

  const fmt = (d) => new Intl.DateTimeFormat('en-IN', { 
    year: 'numeric', month: 'short', day: 'numeric', 
    hour: '2-digit', minute: '2-digit' 
  }).format(new Date(d))

  const filteredUsers = users.filter(user => 
    user.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage)
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const exportToCSV = () => {
    if (!users || users.length === 0) return;
    
    const headers = ['Name', 'Email', 'Provider', 'Joined Date'];
    const csvRows = [headers.join(',')];
    
    users.forEach(user => {
      const row = [
        `"${user.fullName || 'Anonymous User'}"`,
        `"${user.email || ''}"`,
        `"${user.provider || 'local'}"`,
        `"${fmt(user.createdAt)}"`
      ];
      csvRows.push(row.join(','));
    });
    
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const downloadLink = document.createElement('a');
    downloadLink.href = url;
    downloadLink.setAttribute('download', 'users_export.csv');
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  const exportToExcel = () => {
    if (!users || users.length === 0) return;
    
    const data = users.map(user => ({
      Name: user.fullName || 'Anonymous User',
      Email: user.email || '',
      Provider: user.provider || 'local',
      'Joined Date': fmt(user.createdAt)
    }));
    
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Users");
    
    XLSX.writeFile(workbook, "users_export.xlsx");
  };

  return (
    <AdminLayout title="Registered Users">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ position: 'relative', flex: '1 1 300px', maxWidth: '400px' }}>
          <Search size={18} color="#C4A696" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search users by name or email..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setCurrentPage(1)
            }}
            style={{
              width: '100%',
              padding: '12px 16px 12px 44px',
              borderRadius: '999px',
              border: '1px solid rgba(248,200,220,0.5)',
              background: '#fff',
              outline: 'none',
              color: '#7A5C4E',
              fontSize: '0.9rem',
              boxShadow: '0 4px 12px rgba(122,92,78,0.03)'
            }}
          />
        </div>
        
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={exportToCSV}
            style={{
              padding: '8px 16px', borderRadius: '999px',
              border: '1px solid rgba(248,200,220,0.4)', background: '#fff',
              color: '#7A5C4E', fontSize: '0.875rem', fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            className="export-btn"
          >
            <Download size={16} /> CSV
          </button>
          
          <button
            onClick={exportToExcel}
            style={{
              padding: '8px 16px', borderRadius: '999px',
              border: '1px solid rgba(248,200,220,0.4)', background: '#fff',
              color: '#7A5C4E', fontSize: '0.875rem', fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            className="export-btn"
          >
            <Download size={16} /> Excel
          </button>

          <div style={{ 
            background: '#fff', padding: '8px 16px', borderRadius: '999px', 
            border: '1px solid rgba(248,200,220,0.4)', color: '#7A5C4E', 
            fontSize: '0.875rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px'
          }}>
            <User size={16} color="#E8A0B8" />
            Total Users: {users.length}
          </div>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {[1,2,3,4,5].map(i => (
            <div key={i} className="skeleton" style={{ height: '72px', borderRadius: '16px' }} />
          ))}
        </div>
      ) : error ? (
        <div style={{ background: '#FEF2F2', color: '#B91C1C', padding: '16px', borderRadius: '12px' }}>
          {error}
        </div>
      ) : filteredUsers.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: '#fff', borderRadius: '24px', border: '1px dashed rgba(248,200,220,0.6)' }}>
          <User size={48} color="#F8C8DC" style={{ margin: '0 auto 16px' }} />
          <h3 style={{ color: '#7A5C4E', fontWeight: 700, marginBottom: '8px' }}>No users found</h3>
          <p style={{ color: '#9E7B6C' }}>No users match your search criteria.</p>
        </div>
      ) : (
        <div style={{ background: '#fff', borderRadius: '24px', overflow: 'hidden', border: '1px solid rgba(248,200,220,0.3)', boxShadow: '0 8px 24px rgba(122,92,78,0.04)' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'rgba(248,200,220,0.15)', borderBottom: '1px solid rgba(248,200,220,0.4)' }}>
                  <th style={{ padding: '16px 24px', color: '#7A5C4E', fontSize: '0.8125rem', fontWeight: 700, textTransform: 'uppercase' }}>User</th>
                  <th style={{ padding: '16px 24px', color: '#7A5C4E', fontSize: '0.8125rem', fontWeight: 700, textTransform: 'uppercase' }}>Contact</th>
                  <th style={{ padding: '16px 24px', color: '#7A5C4E', fontSize: '0.8125rem', fontWeight: 700, textTransform: 'uppercase' }}>Provider</th>
                  <th style={{ padding: '16px 24px', color: '#7A5C4E', fontSize: '0.8125rem', fontWeight: 700, textTransform: 'uppercase' }}>Joined</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.map((user) => (
                  <tr key={user._id} style={{ borderBottom: '1px solid rgba(248,200,220,0.2)', transition: 'background 0.2s' }} className="user-row">
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        {user.avatar ? (
                          <img src={user.avatar} alt={user.fullName} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#FFF0F5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#E8A0B8', fontWeight: 800, fontSize: '1.2rem' }}>
                            {user.fullName?.charAt(0)?.toUpperCase() || 'U'}
                          </div>
                        )}
                        <div>
                          <div style={{ fontWeight: 700, color: '#7A5C4E', fontSize: '0.95rem' }}>{user.fullName || 'Anonymous User'}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#9E7B6C', fontSize: '0.85rem' }}>
                          <Mail size={14} color="#C4A696" /> {user.email}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <span style={{ 
                        display: 'inline-flex', alignItems: 'center', gap: '6px',
                        padding: '4px 10px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'capitalize',
                        background: user.provider === 'google' ? 'rgba(234,67,53,0.1)' : 'rgba(248,200,220,0.2)',
                        color: user.provider === 'google' ? '#EA4335' : '#7A5C4E'
                      }}>
                        {user.provider === 'google' ? <LogIn size={12} /> : <User size={12} />}
                        {user.provider || 'local'}
                      </span>
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#9E7B6C', fontSize: '0.85rem' }}>
                        <Calendar size={14} color="#C4A696" />
                        {fmt(user.createdAt)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', borderTop: '1px solid rgba(248,200,220,0.3)', background: '#FAFAFA' }}>
              <span style={{ color: '#9E7B6C', fontSize: '0.875rem' }}>
                Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredUsers.length)} of {filteredUsers.length}
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', borderRadius: '8px', border: '1px solid rgba(248,200,220,0.4)', background: '#fff', color: '#7A5C4E', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', opacity: currentPage === 1 ? 0.5 : 1 }}
                >
                  <ChevronLeft size={16} />
                </button>
                <button 
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', borderRadius: '8px', border: '1px solid rgba(248,200,220,0.4)', background: '#fff', color: '#7A5C4E', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer', opacity: currentPage === totalPages ? 0.5 : 1 }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <style>{`
        .user-row:hover {
          background: rgba(248,200,220,0.05) !important;
        }
        .export-btn:hover {
          background: rgba(248,200,220,0.15) !important;
        }
      `}</style>
    </AdminLayout>
  )
}
