// ============================================================
// ADMIN AUTH MODULE — Token management, login, admin management
// ============================================================

// AdminAuth — Session-based token management
var AdminAuth = {
  getToken: function() { return sessionStorage.getItem('r5p-admin-token'); },
  setToken: function(token) { sessionStorage.setItem('r5p-admin-token', token); },
  clearToken: function() { sessionStorage.removeItem('r5p-admin-token'); sessionStorage.removeItem('r5p-admin'); },
  getAdmin: function() { try { return JSON.parse(sessionStorage.getItem('r5p-admin')); } catch(e) { return null; } },
  setAdmin: function(admin) { sessionStorage.setItem('r5p-admin', JSON.stringify(admin)); },
  isLoggedIn: function() { return !!this.getToken(); },
  logout: function() {
    var token = this.getToken();
    if (token) {
      fetch('/api/admin/logout', { method: 'POST', headers: { 'Authorization': 'Bearer ' + token } }).catch(function(){});
    }
    this.clearToken();
  }
};

// AdminApi — Fetch wrapper that adds Bearer token to all requests
var AdminApi = {
  _fetch: function(path, opts) {
    opts = opts || {};
    opts.headers = Object.assign({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + (AdminAuth.getToken() || '')
    }, opts.headers || {});
    return fetch(path, opts).then(function(res) {
      if (res.status === 401) { 
        AdminAuth.clearToken(); 
        throw new Error('Sesion expirada'); 
      }
      if (!res.ok) return res.json().then(function(e) { throw new Error(e.detail || 'Error'); });
      return res.json();
    });
  },
  get: function(path) { return this._fetch(path); },
  post: function(path, body) { return this._fetch(path, { method: 'POST', body: JSON.stringify(body) }); },
  patch: function(path, body) { return this._fetch(path, { method: 'PATCH', body: JSON.stringify(body) }); },
  delete: function(path) { return this._fetch(path, { method: 'DELETE' }); },

  // Auth endpoints
  login: function(email, password) {
    return fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, password: password })
    }).then(function(r) {
      if (!r.ok) return r.json().then(function(e) { throw new Error(e.detail || 'Error'); });
      return r.json();
    });
  },
  getMe: function() { return this.get('/api/admin/me'); },
  changePassword: function(currentPw, newPw) {
    return this.post('/api/admin/change-password', { current_password: currentPw, new_password: newPw });
  },

  // Admin management
  listAdmins: function() { return this.get('/api/admin/admins'); },
  createAdmin: function(email, displayName) {
    return this.post('/api/admin/admins', { email: email, display_name: displayName });
  },
  resetAdminPassword: function(adminId) {
    return this.post('/api/admin/admins/' + adminId + '/reset-password', {});
  },

  // Metrics
  getOverview: function(from, to) {
    return this.get('/api/admin/metrics/overview?from_ts=' + (from || 0) + '&to_ts=' + (to || 0));
  },
  getTimeseries: function(metric, from, to, gameId) {
    var url = '/api/admin/metrics/timeseries?metric=' + metric + '&from_ts=' + (from || 0) + '&to_ts=' + (to || 0);
    if (gameId) url += '&game_id=' + gameId;
    return this.get(url);
  },
  getEvents: function(from, to, gameId, eventType, limit) {
    var url = '/api/admin/metrics/events?from_ts=' + (from || 0) + '&to_ts=' + (to || 0);
    if (gameId) url += '&game_id=' + gameId;
    if (eventType) url += '&event_type=' + eventType;
    if (limit) url += '&limit=' + limit;
    return this.get(url);
  },
  getPerGame: function(gameId) {
    return this.get('/api/admin/metrics/per-game/' + gameId);
  },
  getExportUrl: function(from, to, gameId) {
    var url = '/api/admin/metrics/export.csv?from_ts=' + (from || 0) + '&to_ts=' + (to || 0);
    if (gameId) url += '&game_id=' + gameId;
    return url;
  }
};

// ============================================================
// AdminLoginScreen — Full-screen login component
// ============================================================
function AdminLoginScreen({ onLogin }) {
  var [mode, setMode] = useState('login');
  var [email, setEmail] = useState('');
  var [password, setPassword] = useState('');
  var [newPassword, setNewPassword] = useState('');
  var [confirmPassword, setConfirmPassword] = useState('');
  var [error, setError] = useState('');
  var [loading, setLoading] = useState(false);

  var handleLogin = function() {
    if (!email.trim() || !password.trim()) {
      setError('Por favor ingresa email y contraseña');
      return;
    }
    setError('');
    setLoading(true);

    AdminApi.login(email, password)
      .then(function(response) {
        AdminAuth.setToken(response.token);
        AdminAuth.setAdmin(response.admin);

        if (response.must_change_pw) {
          setMode('change_password');
          setPassword('');
          setNewPassword('');
          setConfirmPassword('');
          setLoading(false);
        } else {
          onLogin();
        }
      })
      .catch(function(err) {
        setError(err.message || 'Error en login');
        setLoading(false);
      });
  };

  var handleChangePassword = function() {
    var np = newPassword;
    var cp = confirmPassword;
    if (!np || !cp) {
      setError('Por favor ingresa la nueva contraseña');
      return;
    }
    if (np.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      return;
    }
    if (np !== cp) {
      setError('Las contraseñas no coinciden');
      return;
    }
    setError('');
    setLoading(true);

    AdminApi.changePassword('', np)
      .then(function() {
        onLogin();
      })
      .catch(function(err) {
        setError(err.message || 'Error cambiando contraseña');
        setLoading(false);
      });
  };

  var [forgotEmail, setForgotEmail] = useState('');
  var [forgotSent, setForgotSent] = useState(false);
  var [forgotMsg, setForgotMsg] = useState('');
  var [resetToken, setResetToken] = useState('');
  var [resetNewPw, setResetNewPw] = useState('');
  var [resetConfirmPw, setResetConfirmPw] = useState('');

  // Check URL for ?reset_token= on mount
  useEffect(function() {
    var params = new URLSearchParams(window.location.search);
    var token = params.get('reset_token');
    if (token) {
      setResetToken(token);
      setMode('reset');
      // Clean the URL
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  var handleForgotClick = function() {
    setMode('forgot');
    setError('');
    setForgotSent(false);
    setForgotMsg('');
    setForgotEmail(email || '');
  };

  var handleForgotSubmit = function() {
    if (!forgotEmail.trim() || !forgotEmail.includes('@')) {
      setError('Ingresa un email válido');
      return;
    }
    setError('');
    setLoading(true);
    fetch('/api/admin/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: forgotEmail.trim() })
    }).then(function(r) { return r.json(); })
      .then(function(data) {
        setForgotSent(true);
        setForgotMsg(data.message || 'Revisa tu correo.');
        setLoading(false);
      }).catch(function() {
        setError('Error al enviar solicitud');
        setLoading(false);
      });
  };

  var handleResetSubmit = function() {
    if (!resetNewPw || resetNewPw.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      return;
    }
    if (resetNewPw !== resetConfirmPw) {
      setError('Las contraseñas no coinciden');
      return;
    }
    setError('');
    setLoading(true);
    fetch('/api/admin/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: resetToken, new_password: resetNewPw })
    }).then(function(r) {
      if (!r.ok) return r.json().then(function(e) { throw new Error(e.detail || 'Error'); });
      return r.json();
    }).then(function() {
      setMode('login');
      setError('');
      setForgotMsg('Contraseña actualizada. Inicia sesión.');
      setLoading(false);
    }).catch(function(err) {
      setError(err.message || 'Error al restablecer contraseña');
      setLoading(false);
    });
  };

  var handleBackToLogin = function() {
    setMode('login');
    setEmail('');
    setPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
  };

  // LOGIN MODE
  if (mode === 'login') {
    return React.createElement('div', {
      style: {
        minHeight: '100vh',
        background: 'var(--bg-primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Barlow, sans-serif',
        padding: '20px'
      }
    },
      React.createElement('div', {
        style: {
          maxWidth: '400px',
          width: '100%',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)',
          padding: '40px',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)'
        }
      },
        React.createElement('div', { style: { textAlign: 'center', marginBottom: '32px' } },
          React.createElement('div', { style: { fontSize: '3rem', marginBottom: '12px' } }, '🔐'),
          React.createElement('h1', {
            style: {
              fontFamily: 'Oswald, sans-serif',
              fontSize: '1.8rem',
              margin: '0 0 8px 0',
              color: 'var(--text-primary)',
              letterSpacing: '1px'
            }
          }, 'Panel Admin'),
          React.createElement('p', {
            style: {
              margin: '0',
              color: 'var(--text-muted)',
              fontSize: '0.9rem'
            }
          }, 'Rumbo al 5° Partido')
        ),

        // Success message (e.g. after password reset)
        forgotMsg && React.createElement('p', {
          style: { color: 'var(--green-light)', fontSize: '0.9rem', textAlign: 'center', marginBottom: '16px', padding: '10px', background: 'rgba(0,168,107,0.1)', borderRadius: '8px', border: '1px solid var(--green-light)' }
        }, '✅ ' + forgotMsg),

        // Email input
        React.createElement('div', { style: { marginBottom: '16px' } },
          React.createElement('label', {
            style: {
              display: 'block',
              marginBottom: '6px',
              color: 'var(--text-secondary)',
              fontSize: '0.85rem',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }
          }, 'Email'),
          React.createElement('input', {
            type: 'email',
            value: email,
            onChange: function(e) { setEmail(e.target.value); },
            onKeyDown: function(e) { if (e.key === 'Enter') handleLogin(); },
            disabled: loading,
            placeholder: 'admin@example.com',
            style: {
              width: '100%',
              padding: '12px 14px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              color: 'var(--text-primary)',
              fontFamily: 'Barlow, sans-serif',
              fontSize: '1rem',
              boxSizing: 'border-box',
              transition: 'border-color 0.3s'
            }
          })
        ),

        // Password input
        React.createElement('div', { style: { marginBottom: '24px' } },
          React.createElement('label', {
            style: {
              display: 'block',
              marginBottom: '6px',
              color: 'var(--text-secondary)',
              fontSize: '0.85rem',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }
          }, 'Contraseña'),
          React.createElement('input', {
            type: 'password',
            value: password,
            onChange: function(e) { setPassword(e.target.value); },
            onKeyDown: function(e) { if (e.key === 'Enter') handleLogin(); },
            disabled: loading,
            placeholder: '••••••••',
            style: {
              width: '100%',
              padding: '12px 14px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              color: 'var(--text-primary)',
              fontFamily: 'Barlow, sans-serif',
              fontSize: '1rem',
              boxSizing: 'border-box',
              transition: 'border-color 0.3s'
            }
          })
        ),

        // Error message
        error && React.createElement('div', {
          style: {
            marginBottom: '16px',
            padding: '12px',
            background: 'rgba(255, 71, 87, 0.1)',
            border: '1px solid var(--red-light)',
            borderRadius: '8px',
            color: 'var(--red-light)',
            fontSize: '0.9rem',
            textAlign: 'center'
          }
        }, error),

        // Login button
        React.createElement('button', {
          onClick: handleLogin,
          disabled: loading || !email.trim() || !password.trim(),
          style: {
            width: '100%',
            padding: '12px',
            background: loading ? 'var(--text-muted)' : 'var(--green)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontFamily: 'Oswald, sans-serif',
            fontSize: '1.1rem',
            fontWeight: 700,
            letterSpacing: '1px',
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'background 0.3s'
          }
        }, loading ? '⏳ Ingresando...' : '🚀 Ingresar'),

        // Forgot password link
        React.createElement('div', {
          style: {
            marginTop: '20px',
            textAlign: 'center'
          }
        },
          React.createElement('button', {
            onClick: handleForgotClick,
            disabled: loading,
            style: {
              background: 'none',
              border: 'none',
              color: 'var(--cisco-blue)',
              fontSize: '0.85rem',
              cursor: 'pointer',
              textDecoration: 'underline',
              fontFamily: 'Barlow, sans-serif',
              padding: '0'
            }
          }, '¿Olvidaste tu contraseña?')
        )
      )
    );
  }

  // CHANGE PASSWORD MODE
  if (mode === 'change_password') {
    return React.createElement('div', {
      style: {
        minHeight: '100vh',
        background: 'var(--bg-primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Barlow, sans-serif',
        padding: '20px'
      }
    },
      React.createElement('div', {
        style: {
          maxWidth: '400px',
          width: '100%',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)',
          padding: '40px',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)'
        }
      },
        React.createElement('div', { style: { textAlign: 'center', marginBottom: '32px' } },
          React.createElement('div', { style: { fontSize: '3rem', marginBottom: '12px' } }, '🔑'),
          React.createElement('h1', {
            style: {
              fontFamily: 'Oswald, sans-serif',
              fontSize: '1.8rem',
              margin: '0 0 8px 0',
              color: 'var(--text-primary)',
              letterSpacing: '1px'
            }
          }, 'Cambiar Contraseña'),
          React.createElement('p', {
            style: {
              margin: '0',
              color: 'var(--text-muted)',
              fontSize: '0.9rem'
            }
          }, 'Primera vez accediendo. Por favor establece una nueva contraseña.')
        ),

        // New password input
        React.createElement('div', { style: { marginBottom: '16px' } },
          React.createElement('label', {
            style: {
              display: 'block',
              marginBottom: '6px',
              color: 'var(--text-secondary)',
              fontSize: '0.85rem',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }
          }, 'Nueva Contraseña'),
          React.createElement('input', {
            type: 'password',
            value: newPassword,
            onChange: function(e) { setNewPassword(e.target.value); },
            disabled: loading,
            placeholder: 'Minimo 8 caracteres',
            style: {
              width: '100%',
              padding: '12px 14px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              color: 'var(--text-primary)',
              fontFamily: 'Barlow, sans-serif',
              fontSize: '1rem',
              boxSizing: 'border-box'
            }
          })
        ),

        // Confirm password input
        React.createElement('div', { style: { marginBottom: '24px' } },
          React.createElement('label', {
            style: {
              display: 'block',
              marginBottom: '6px',
              color: 'var(--text-secondary)',
              fontSize: '0.85rem',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }
          }, 'Confirmar Contraseña'),
          React.createElement('input', {
            type: 'password',
            value: confirmPassword,
            onChange: function(e) { setConfirmPassword(e.target.value); },
            disabled: loading,
            placeholder: 'Repite la contraseña',
            style: {
              width: '100%',
              padding: '12px 14px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              color: 'var(--text-primary)',
              fontFamily: 'Barlow, sans-serif',
              fontSize: '1rem',
              boxSizing: 'border-box'
            }
          })
        ),

        // Error message
        error && React.createElement('div', {
          style: {
            marginBottom: '16px',
            padding: '12px',
            background: 'rgba(255, 71, 87, 0.1)',
            border: '1px solid var(--red-light)',
            borderRadius: '8px',
            color: 'var(--red-light)',
            fontSize: '0.9rem',
            textAlign: 'center'
          }
        }, error),

        // Change password button
        React.createElement('button', {
          onClick: handleChangePassword,
          disabled: loading || !newPassword.trim() || !confirmPassword.trim(),
          style: {
            width: '100%',
            padding: '12px',
            background: loading ? 'var(--text-muted)' : 'var(--gold)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontFamily: 'Oswald, sans-serif',
            fontSize: '1.1rem',
            fontWeight: 700,
            letterSpacing: '1px',
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'background 0.3s'
          }
        }, loading ? '⏳ Cambiando...' : '✓ Guardar Contraseña'),

        // Back to login
        React.createElement('div', {
          style: {
            marginTop: '20px',
            textAlign: 'center'
          }
        },
          React.createElement('button', {
            onClick: handleBackToLogin,
            disabled: loading,
            style: {
              background: 'none',
              border: 'none',
              color: 'var(--cisco-blue)',
              fontSize: '0.85rem',
              cursor: 'pointer',
              textDecoration: 'underline',
              fontFamily: 'Barlow, sans-serif',
              padding: '0'
            }
          }, '← Volver al login')
        )
      )
    );
  }

  // FORGOT PASSWORD MODE
  if (mode === 'forgot') {
    return React.createElement('div', {
      style: {
        minHeight: '100vh',
        background: 'var(--bg-primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Barlow, sans-serif',
        padding: '20px'
      }
    },
      React.createElement('div', {
        style: {
          maxWidth: '400px',
          width: '100%',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)',
          padding: '40px',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)'
        }
      },
        React.createElement('div', { style: { textAlign: 'center', marginBottom: '32px' } },
          React.createElement('div', { style: { fontSize: '3rem', marginBottom: '12px' } }, '📧'),
          React.createElement('h1', {
            style: { fontFamily: 'Oswald, sans-serif', fontSize: '1.8rem', margin: '0 0 8px 0', color: 'var(--text-primary)', letterSpacing: '1px' }
          }, 'Recuperar Contraseña'),
          React.createElement('p', {
            style: { margin: '0', color: 'var(--text-muted)', fontSize: '0.9rem' }
          }, 'Rumbo al 5° Partido')
        ),

        !forgotSent
          ? React.createElement('div', null,
              React.createElement('p', {
                style: { color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px', lineHeight: '1.5' }
              }, 'Ingresa tu email de administrador. Si está registrado, recibirás un enlace para restablecer tu contraseña.'),
              React.createElement('input', {
                type: 'email', value: forgotEmail,
                onChange: function(e) { setForgotEmail(e.target.value); },
                onKeyDown: function(e) { if (e.key === 'Enter') handleForgotSubmit(); },
                placeholder: 'tu-email@cisco.com',
                disabled: loading,
                style: { width: '100%', padding: '12px 14px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)', fontFamily: 'Barlow, sans-serif', fontSize: '1rem', marginBottom: '16px', boxSizing: 'border-box' }
              }),
              error && React.createElement('p', { style: { color: 'var(--red-light)', fontSize: '0.85rem', marginBottom: '12px', textAlign: 'center' } }, error),
              React.createElement('button', {
                onClick: handleForgotSubmit,
                disabled: loading,
                style: { width: '100%', padding: '12px', background: 'linear-gradient(135deg, var(--green), #00A86B)', color: 'white', border: 'none', borderRadius: '8px', fontFamily: 'Oswald, sans-serif', fontSize: '1.1rem', fontWeight: 700, cursor: 'pointer', marginBottom: '12px' }
              }, loading ? '⏳ Enviando...' : '📧 Enviar enlace de recuperación')
            )
          : React.createElement('div', {
              style: { padding: '20px', background: 'rgba(0,168,107,0.1)', border: '1px solid var(--green-light)', borderRadius: '8px', textAlign: 'center', lineHeight: '1.6' }
            },
              React.createElement('p', { style: { color: 'var(--text-primary)', fontSize: '1rem', margin: '0 0 8px 0' } }, '✅ Solicitud enviada'),
              React.createElement('p', { style: { color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 } }, forgotMsg)
            ),

        React.createElement('button', {
          onClick: handleBackToLogin,
          style: { width: '100%', padding: '12px', background: 'var(--cisco-blue)', color: 'white', border: 'none', borderRadius: '8px', fontFamily: 'Oswald, sans-serif', fontSize: '1.1rem', fontWeight: 700, letterSpacing: '1px', cursor: 'pointer', marginTop: '16px' }
        }, '← Volver')
      )
    );
  }

  // RESET MODE (from email link with ?reset_token=)
  if (mode === 'reset') {
    return React.createElement('div', {
      style: {
        minHeight: '100vh',
        background: 'var(--bg-primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Barlow, sans-serif',
        padding: '20px'
      }
    },
      React.createElement('div', {
        style: {
          maxWidth: '400px',
          width: '100%',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)',
          padding: '40px',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)'
        }
      },
        React.createElement('div', { style: { textAlign: 'center', marginBottom: '32px' } },
          React.createElement('div', { style: { fontSize: '3rem', marginBottom: '12px' } }, '🔑'),
          React.createElement('h1', {
            style: { fontFamily: 'Oswald, sans-serif', fontSize: '1.8rem', margin: '0 0 8px 0', color: 'var(--text-primary)', letterSpacing: '1px' }
          }, 'Nueva Contraseña'),
          React.createElement('p', {
            style: { margin: '0', color: 'var(--text-muted)', fontSize: '0.9rem' }
          }, 'Ingresa tu nueva contraseña')
        ),

        React.createElement('div', { style: { marginBottom: '16px' } },
          React.createElement('label', { style: { display: 'block', marginBottom: '6px', color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' } }, 'Nueva contraseña'),
          React.createElement('input', {
            type: 'password', value: resetNewPw,
            onChange: function(e) { setResetNewPw(e.target.value); },
            placeholder: 'Mínimo 8 caracteres',
            disabled: loading,
            style: { width: '100%', padding: '12px 14px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)', fontFamily: 'Barlow, sans-serif', fontSize: '1rem', boxSizing: 'border-box' }
          })
        ),
        React.createElement('div', { style: { marginBottom: '16px' } },
          React.createElement('label', { style: { display: 'block', marginBottom: '6px', color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' } }, 'Confirmar contraseña'),
          React.createElement('input', {
            type: 'password', value: resetConfirmPw,
            onChange: function(e) { setResetConfirmPw(e.target.value); },
            onKeyDown: function(e) { if (e.key === 'Enter') handleResetSubmit(); },
            placeholder: 'Repite la contraseña',
            disabled: loading,
            style: { width: '100%', padding: '12px 14px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)', fontFamily: 'Barlow, sans-serif', fontSize: '1rem', boxSizing: 'border-box' }
          })
        ),

        error && React.createElement('p', { style: { color: 'var(--red-light)', fontSize: '0.85rem', marginBottom: '12px', textAlign: 'center' } }, error),

        React.createElement('button', {
          onClick: handleResetSubmit,
          disabled: loading,
          style: { width: '100%', padding: '12px', background: 'linear-gradient(135deg, var(--gold), #B8860B)', color: 'white', border: 'none', borderRadius: '8px', fontFamily: 'Oswald, sans-serif', fontSize: '1.1rem', fontWeight: 700, cursor: 'pointer', marginBottom: '12px' }
        }, loading ? '⏳ Guardando...' : '🔑 Establecer contraseña'),

        React.createElement('button', {
          onClick: handleBackToLogin,
          style: { width: '100%', padding: '12px', background: 'var(--cisco-blue)', color: 'white', border: 'none', borderRadius: '8px', fontFamily: 'Oswald, sans-serif', fontSize: '1.1rem', fontWeight: 700, letterSpacing: '1px', cursor: 'pointer' }
        }, '← Volver al login')
      )
    );
  }
}

// ============================================================
// AdminUserManager — Manage admin users
// ============================================================
function AdminUserManager() {
  var [admins, setAdmins] = useState([]);
  var [loading, setLoading] = useState(true);
  var [newEmail, setNewEmail] = useState('');
  var [newDisplayName, setNewDisplayName] = useState('');
  var [creating, setCreating] = useState(false);
  var [error, setError] = useState('');

  useEffect(function() {
    AdminApi.listAdmins()
      .then(function(list) {
        setAdmins(list);
        setLoading(false);
      })
      .catch(function(err) {
        setError(err.message || 'Error cargando administradores');
        setLoading(false);
      });
  }, []);

  var handleCreateAdmin = function() {
    if (!newEmail.trim() || !newDisplayName.trim()) {
      alert('Por favor completa email y nombre');
      return;
    }
    setCreating(true);
    AdminApi.createAdmin(newEmail, newDisplayName)
      .then(function(response) {
        alert('Admin creado. Contraseña temporal: ' + (response.temp_password || response.password));
        setNewEmail('');
        setNewDisplayName('');
        return AdminApi.listAdmins();
      })
      .then(function(list) {
        setAdmins(list);
        setCreating(false);
      })
      .catch(function(err) {
        alert('Error: ' + (err.message || 'Error desconocido'));
        setCreating(false);
      });
  };

  var handleResetPassword = function(adminId, adminEmail) {
    if (!confirm('¿Restablecer contraseña de ' + adminEmail + '?')) return;
    AdminApi.resetAdminPassword(adminId)
      .then(function(response) {
        alert('Nueva contraseña temporal: ' + (response.temp_password || response.password));
      })
      .catch(function(err) {
        alert('Error: ' + (err.message || 'Error desconocido'));
      });
  };

  return React.createElement('div', {
    style: {
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-sm)',
      padding: '20px',
      marginTop: '24px'
    }
  },
    React.createElement('h2', {
      style: {
        fontFamily: 'Oswald, sans-serif',
        fontSize: '1.3rem',
        margin: '0 0 20px 0',
        color: 'var(--text-primary)',
        letterSpacing: '1px'
      }
    }, '👥 Gestionar Administradores'),

    // Loading or error
    loading && React.createElement('p', {
      style: { color: 'var(--text-muted)' }
    }, 'Cargando...'),

    error && React.createElement('div', {
      style: {
        padding: '12px',
        background: 'rgba(255, 71, 87, 0.1)',
        border: '1px solid var(--red-light)',
        borderRadius: '8px',
        color: 'var(--red-light)',
        marginBottom: '16px'
      }
    }, error),

    !loading && React.createElement('div', null,
      // Create form
      React.createElement('div', {
        style: {
          display: 'grid',
          gridTemplateColumns: '1fr 1fr auto',
          gap: '12px',
          marginBottom: '20px',
          padding: '16px',
          background: 'var(--bg-secondary)',
          borderRadius: '8px'
        }
      },
        React.createElement('input', {
          type: 'email',
          value: newEmail,
          onChange: function(e) { setNewEmail(e.target.value); },
          placeholder: 'Email del nuevo admin',
          disabled: creating,
          style: {
            padding: '10px 12px',
            background: 'var(--bg-primary)',
            border: '1px solid var(--border)',
            borderRadius: '6px',
            color: 'var(--text-primary)',
            fontFamily: 'Barlow, sans-serif',
            fontSize: '0.9rem'
          }
        }),
        React.createElement('input', {
          type: 'text',
          value: newDisplayName,
          onChange: function(e) { setNewDisplayName(e.target.value); },
          placeholder: 'Nombre para mostrar',
          disabled: creating,
          style: {
            padding: '10px 12px',
            background: 'var(--bg-primary)',
            border: '1px solid var(--border)',
            borderRadius: '6px',
            color: 'var(--text-primary)',
            fontFamily: 'Barlow, sans-serif',
            fontSize: '0.9rem'
          }
        }),
        React.createElement('button', {
          onClick: handleCreateAdmin,
          disabled: creating || !newEmail.trim() || !newDisplayName.trim(),
          style: {
            padding: '10px 16px',
            background: 'var(--green)',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            fontFamily: 'Oswald, sans-serif',
            cursor: 'pointer',
            fontSize: '0.9rem'
          }
        }, creating ? '⏳' : '➕ Crear')
      ),

      // Admins list table
      React.createElement('table', {
        style: {
          width: '100%',
          borderCollapse: 'collapse'
        }
      },
        React.createElement('thead', null,
          React.createElement('tr', {
            style: {
              borderBottom: '2px solid var(--border)',
              color: 'var(--text-secondary)',
              fontSize: '0.85rem',
              textTransform: 'uppercase',
              fontWeight: 600
            }
          },
            React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, 'Email'),
            React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, 'Nombre'),
            React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, 'Activo'),
            React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, 'Acciones')
          )
        ),
        React.createElement('tbody', null,
          admins.map(function(admin, idx) {
            return React.createElement('tr', {
              key: admin.id || idx,
              style: {
                borderBottom: '1px solid var(--border)',
                color: 'var(--text-primary)',
                fontSize: '0.9rem'
              }
            },
              React.createElement('td', { style: { padding: '10px 0' } }, admin.email),
              React.createElement('td', { style: { padding: '10px 0' } }, admin.display_name || '-'),
              React.createElement('td', { style: { padding: '10px 0' } }, admin.is_active ? '✓' : '✗'),
              React.createElement('td', { style: { padding: '10px 0' } },
                React.createElement('button', {
                  onClick: function() { handleResetPassword(admin.id, admin.email); },
                  style: {
                    padding: '6px 12px',
                    background: 'var(--cisco-blue)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '0.8rem',
                    cursor: 'pointer'
                  }
                }, 'Resetear Pass')
              )
            );
          })
        )
      )
    )
  );
}
