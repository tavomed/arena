// ============================================================
// ADMIN DASHBOARD — Metrics reporting and analytics
// ============================================================

function AdminDashboard({ onBack, onLogout }) {
  var [tab, setTab] = useState('overview');
  var [overview, setOverview] = useState(null);
  var [games, setGames] = useState([]);
  var [events, setEvents] = useState([]);
  var [loading, setLoading] = useState(true);
  var [admin, setAdmin] = useState(null);
  var dashRef = useRef(null);

  useEffect(function() {
    var adminData = AdminAuth.getAdmin();
    setAdmin(adminData);

    AdminApi.getOverview()
      .then(function(data) {
        setOverview(data);
        setLoading(false);
      })
      .catch(function() {
        setLoading(false);
      });
  }, []);

  var handleLogout = function() {
    if (confirm('¿Cerrar sesión de administrador?')) {
      AdminAuth.logout();
      if (onLogout) { onLogout(); } else { onBack(); }
    }
  };

  var exportPDF = function() {
    var container = dashRef.current;
    if (!container) return;
    
    // Temporarily make background solid for capture
    var origBg = container.style.background;
    container.style.background = '#0A0E17';
    
    html2canvas(container, {
      backgroundColor: '#0A0E17',
      scale: 2,
      useCORS: true,
      logging: false
    }).then(function(canvas) {
      container.style.background = origBg;
      
      var imgData = canvas.toDataURL('image/png');
      var pdf = new jspdf.jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });
      
      var pageWidth = pdf.internal.pageSize.getWidth();
      var pageHeight = pdf.internal.pageSize.getHeight();
      
      // Add title
      pdf.setFontSize(16);
      pdf.setTextColor(0, 0, 0);
      pdf.text('Rumbo al 5° Partido — Reporte de Métricas', 14, 15);
      
      // Add date
      var now = new Date();
      var dateStr = now.toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' });
      pdf.setFontSize(10);
      pdf.setTextColor(100, 100, 100);
      pdf.text('Generado: ' + dateStr, 14, 22);
      
      // Calculate image dimensions to fit page
      var imgWidth = pageWidth - 28;
      var imgHeight = (canvas.height * imgWidth) / canvas.width;
      var yOffset = 28;
      
      // If image is taller than remaining page, scale down or split
      var maxImgHeight = pageHeight - yOffset - 10;
      if (imgHeight > maxImgHeight) {
        // Scale to fit
        imgHeight = maxImgHeight;
        imgWidth = (canvas.width * imgHeight) / canvas.height;
      }
      
      pdf.addImage(imgData, 'PNG', 14, yOffset, imgWidth, imgHeight);
      
      var fileName = 'metricas-rumbo5to-' + now.toISOString().split('T')[0] + '.pdf';
      pdf.save(fileName);
    }).catch(function(err) {
      console.error('Error generating PDF:', err);
      alert('Error generando PDF. Intenta de nuevo.');
    });
  };

  // Header
  var headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 24px',
    background: 'var(--bg-card)',
    borderBottom: '1px solid var(--border)',
    marginBottom: '24px'
  };

  var titleStyle = {
    flex: 1,
    textAlign: 'center'
  };

  var adminInfoStyle = {
    display: 'flex',
    gap: '16px',
    alignItems: 'center'
  };

  // Tab styles
  var tabBarStyle = {
    display: 'flex',
    gap: '8px',
    padding: '0 24px 24px',
    borderBottom: '1px solid var(--border)',
    marginBottom: '24px'
  };

  var getTabStyle = function(tabName) {
    var isActive = tab === tabName;
    return {
      padding: '10px 20px',
      background: isActive ? 'var(--cisco-blue)' : 'var(--bg-secondary)',
      color: isActive ? 'white' : 'var(--text-muted)',
      border: 'none',
      borderRadius: '6px 6px 0 0',
      cursor: 'pointer',
      fontFamily: 'Oswald, sans-serif',
      fontSize: '0.95rem',
      fontWeight: 600,
      transition: 'all 0.3s'
    };
  };

  // Container style
  var contentStyle = {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '0 24px'
  };

  return React.createElement('div', {
    ref: dashRef,
    style: {
      minHeight: '100vh',
      background: 'var(--bg-primary)',
      color: 'var(--text-primary)',
      fontFamily: 'Barlow, sans-serif'
    }
  },
    // Header
    React.createElement('div', { style: headerStyle },
      React.createElement('button', {
        onClick: onBack,
        style: {
          background: 'none',
          border: 'none',
          color: 'var(--cisco-blue)',
          fontSize: '1.5rem',
          cursor: 'pointer',
          padding: '0'
        }
      }, '← Volver'),
      React.createElement('h1', {
        style: Object.assign({}, titleStyle, {
          fontFamily: 'Oswald, sans-serif',
          fontSize: '1.5rem',
          margin: '0',
          letterSpacing: '1px'
        })
      }, '📊 Panel de Administración'),
       React.createElement('div', { style: adminInfoStyle },
         React.createElement('div', {
           style: {
             textAlign: 'right',
             fontSize: '0.9rem'
           }
         },
           React.createElement('div', { style: { color: 'var(--text-secondary)' } }, 'Logged as'),
           React.createElement('div', { style: { fontWeight: 600, color: 'var(--gold-bright)' } }, admin ? admin.email : 'Admin')
         ),
         React.createElement('button', {
           onClick: exportPDF,
           style: {
             padding: '8px 16px',
             background: 'linear-gradient(135deg, var(--green), #00A86B)',
             color: 'white',
             border: 'none',
             borderRadius: '8px',
             fontSize: '0.9rem',
             cursor: 'pointer',
             fontFamily: 'Oswald, sans-serif'
           }
         }, '📄 Exportar PDF'),
         React.createElement('button', {
           onClick: handleLogout,
           style: {
             padding: '8px 16px',
             background: 'var(--red-light)',
             color: 'white',
             border: 'none',
             borderRadius: '6px',
             fontFamily: 'Oswald, sans-serif',
             fontSize: '0.9rem',
             cursor: 'pointer'
           }
         }, '🚪 Logout')
       )
    ),

    // Tab bar
    React.createElement('div', { style: tabBarStyle },
      React.createElement('button', {
        onClick: function() { setTab('overview'); },
        style: getTabStyle('overview')
      }, '📈 Resumen'),
      React.createElement('button', {
        onClick: function() { setTab('games'); },
        style: getTabStyle('games')
      }, '⚽ Por Juego'),
      React.createElement('button', {
        onClick: function() { setTab('events'); },
        style: getTabStyle('events')
      }, '📝 Eventos'),
      React.createElement('button', {
        onClick: function() { setTab('admins'); },
        style: getTabStyle('admins')
      }, '👥 Administradores')
    ),

    // Content
    React.createElement('div', { style: contentStyle },
      loading
        ? React.createElement('p', { style: { textAlign: 'center', color: 'var(--text-muted)', fontSize: '1.1rem' } }, 'Cargando...')
        : tab === 'overview'
            ? React.createElement(OverviewTab, { overview: overview, setTab: setTab })
            : tab === 'games'
            ? React.createElement(GamesTab, {})
            : tab === 'events'
            ? React.createElement(EventsTab, {})
            : tab === 'admins'
            ? React.createElement(AdminsTab, {})
            : null
    ),

    // Bottom padding
    React.createElement('div', { style: { height: '40px' } })
  );
}

// ============================================================
// OVERVIEW TAB
// ============================================================
function OverviewTab({ overview, setTab }) {
  var chartRef = useRef(null);
  var chartInstance = useRef(null);

  useEffect(function() {
    if (!chartRef.current || !overview || !overview.module_popularity) return;

    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    var modules = Object.keys(overview.module_popularity);
    var popularity = Object.values(overview.module_popularity);

    chartInstance.current = new Chart(chartRef.current, {
      type: 'bar',
      data: {
        labels: modules,
        datasets: [
          {
            label: 'Eventos por Módulo',
            data: popularity,
            backgroundColor: 'var(--cisco-blue)',
            borderColor: 'var(--cisco-blue)',
            borderWidth: 1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            labels: {
              color: 'var(--text-muted)',
              font: { family: 'Barlow, sans-serif', size: 12 }
            }
          }
        },
        scales: {
          x: {
            ticks: { color: 'var(--text-muted)', font: { family: 'Barlow, sans-serif' } },
            grid: { color: 'rgba(255, 255, 255, 0.05)' }
          },
          y: {
            ticks: { color: 'var(--text-muted)', font: { family: 'Barlow, sans-serif' } },
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            beginAtZero: true
          }
        }
      }
    });

    return function() {
      if (chartInstance.current) chartInstance.current.destroy();
    };
  }, [overview]);

  if (!overview) {
    return React.createElement('p', { style: { color: 'var(--text-muted)' } }, 'No hay datos disponibles');
  }

  // Metric cards style
  var metricCardStyle = {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
    padding: '20px',
    textAlign: 'center'
  };

  var metricNumberStyle = {
    fontFamily: 'Bebas Neue, sans-serif',
    fontSize: '2.5rem',
    color: 'var(--gold-bright)',
    margin: '10px 0',
    fontWeight: 700
  };

  var metricLabelStyle = {
    fontFamily: 'Barlow, sans-serif',
    color: 'var(--text-muted)',
    fontSize: '0.85rem',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    margin: '0'
  };

  var gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '16px',
    marginBottom: '32px'
  };

  return React.createElement('div', null,
    // Key metrics
    React.createElement('div', { style: gridStyle },
      React.createElement('div', { style: metricCardStyle },
        React.createElement('p', { style: metricLabelStyle }, 'Total de Juegos'),
        React.createElement('div', { style: metricNumberStyle }, overview.total_games || 0)
      ),
      React.createElement('div', { style: metricCardStyle },
        React.createElement('p', { style: metricLabelStyle }, 'Total de Jugadores'),
        React.createElement('div', { style: metricNumberStyle }, overview.total_players || 0)
      ),
      React.createElement('div', { style: metricCardStyle },
        React.createElement('p', { style: metricLabelStyle }, 'Promedio Jugadores/Juego'),
        React.createElement('div', { style: metricNumberStyle }, (overview.avg_players_per_game || 0).toFixed(1))
      ),
      React.createElement('div', { style: metricCardStyle },
        React.createElement('p', { style: metricLabelStyle }, 'Total de Eventos'),
        React.createElement('div', { style: metricNumberStyle }, overview.total_events || 0)
      )
    ),

    // Score stats
    React.createElement('div', { style: gridStyle },
      React.createElement('div', { style: metricCardStyle },
        React.createElement('p', { style: metricLabelStyle }, 'Score Mínimo'),
        React.createElement('div', { style: metricNumberStyle }, overview.score_min || 0)
      ),
      React.createElement('div', { style: metricCardStyle },
        React.createElement('p', { style: metricLabelStyle }, 'Score Máximo'),
        React.createElement('div', { style: metricNumberStyle }, overview.score_max || 0)
      ),
      React.createElement('div', { style: metricCardStyle },
        React.createElement('p', { style: metricLabelStyle }, 'Score Promedio'),
        React.createElement('div', { style: metricNumberStyle }, (overview.score_avg || 0).toFixed(0))
      ),
      React.createElement('div', { style: metricCardStyle },
        React.createElement('p', { style: metricLabelStyle }, 'Desv. Estándar'),
        React.createElement('div', { style: metricNumberStyle }, (overview.score_std || 0).toFixed(0))
      )
    ),

    // Module popularity chart
    React.createElement('div', {
      style: {
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-sm)',
        padding: '20px',
        marginBottom: '32px'
      }
    },
      React.createElement('h3', {
        style: {
          fontFamily: 'Oswald, sans-serif',
          fontSize: '1.2rem',
          margin: '0 0 16px 0',
          color: 'var(--text-primary)',
          letterSpacing: '1px'
        }
      }, '📊 Popularidad de Módulos'),
      React.createElement('div', { style: { position: 'relative', height: '300px' } },
        React.createElement('canvas', { ref: chartRef })
      )
    ),

    // Recent games
    React.createElement('div', {
      style: {
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-sm)',
        padding: '20px'
      }
    },
      React.createElement('h3', {
        style: {
          fontFamily: 'Oswald, sans-serif',
          fontSize: '1.2rem',
          margin: '0 0 16px 0',
          color: 'var(--text-primary)',
          letterSpacing: '1px'
        }
      }, '⚽ Juegos Recientes'),
      overview.recent_games && overview.recent_games.length > 0
        ? React.createElement('table', {
            style: {
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '0.9rem'
            }
          },
            React.createElement('thead', null,
              React.createElement('tr', {
                style: {
                  borderBottom: '2px solid var(--border)',
                  color: 'var(--text-secondary)',
                  fontSize: '0.8rem',
                  textTransform: 'uppercase',
                  fontWeight: 600
                }
              },
                React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, 'Game ID'),
                React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, 'Nombre'),
                React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, 'Jugadores'),
                React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, 'Estado')
              )
            ),
            React.createElement('tbody', null,
              overview.recent_games.map(function(game, idx) {
                return React.createElement('tr', {
                  key: idx,
                  style: {
                    borderBottom: '1px solid var(--border)',
                    color: 'var(--text-primary)'
                  }
                },
                  React.createElement('td', { style: { padding: '10px 0' } }, game.game_id),
                  React.createElement('td', { style: { padding: '10px 0' } }, game.name || '-'),
                  React.createElement('td', { style: { padding: '10px 0' } }, game.player_count || 0),
                  React.createElement('td', { style: { padding: '10px 0' } },
                    React.createElement('span', {
                      style: {
                        padding: '4px 8px',
                        background: game.status === 'active' ? 'var(--green)' : 'var(--text-muted)',
                        color: 'white',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: 600
                      }
                    }, game.status)
                  )
                );
              })
            )
          )
        : React.createElement('p', { style: { color: 'var(--text-muted)', fontStyle: 'italic' } }, 'Sin juegos recientes')
    )
  );
}

// ============================================================
// GAMES TAB
// ============================================================
function GamesTab() {
  var [gamesList, setGamesList] = useState([]);
  var [loading, setLoading] = useState(true);

  useEffect(function() {
    AdminApi.getOverview()
      .then(function(data) {
        setGamesList(data.all_games || []);
        setLoading(false);
      })
      .catch(function() {
        setLoading(false);
      });
  }, []);

  if (loading) return React.createElement('p', { style: { color: 'var(--text-muted)' } }, 'Cargando...');
  if (gamesList.length === 0) return React.createElement('p', { style: { color: 'var(--text-muted)' } }, 'No hay juegos');

  return React.createElement('div', {
    style: {
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-sm)',
      padding: '20px'
    }
  },
    React.createElement('h3', {
      style: {
        fontFamily: 'Oswald, sans-serif',
        fontSize: '1.2rem',
        margin: '0 0 16px 0',
        color: 'var(--text-primary)',
        letterSpacing: '1px'
      }
    }, '⚽ Todos los Juegos'),
    React.createElement('table', {
      style: {
        width: '100%',
        borderCollapse: 'collapse',
        fontSize: '0.9rem'
      }
    },
      React.createElement('thead', null,
        React.createElement('tr', {
          style: {
            borderBottom: '2px solid var(--border)',
            color: 'var(--text-secondary)',
            fontSize: '0.8rem',
            textTransform: 'uppercase',
            fontWeight: 600
          }
        },
          React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, 'Game ID'),
          React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, 'Nombre'),
          React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, 'Ubicación'),
          React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, 'Jugadores'),
          React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, 'Creado')
        )
      ),
      React.createElement('tbody', null,
        gamesList.map(function(game, idx) {
          return React.createElement('tr', {
            key: idx,
            style: {
              borderBottom: '1px solid var(--border)',
              color: 'var(--text-primary)',
              borderCollapse: idx % 2 === 0 ? 'inherit' : 'inherit',
              background: idx % 2 === 0 ? 'transparent' : 'rgba(255, 255, 255, 0.02)'
            }
          },
            React.createElement('td', { style: { padding: '10px 0' } }, game.game_id),
            React.createElement('td', { style: { padding: '10px 0' } }, game.name || '-'),
            React.createElement('td', { style: { padding: '10px 0' } }, game.location || '-'),
            React.createElement('td', { style: { padding: '10px 0' } }, game.player_count || 0),
            React.createElement('td', { style: { padding: '10px 0', fontSize: '0.8rem', color: 'var(--text-muted)' } }, game.created_at ? new Date(game.created_at).toLocaleDateString() : '-')
          );
        })
      )
    )
  );
}

// ============================================================
// EVENTS TAB
// ============================================================
function EventsTab() {
  var [eventsList, setEventsList] = useState([]);
  var [loading, setLoading] = useState(true);

  useEffect(function() {
    AdminApi.getEvents(0, Date.now())
      .then(function(list) {
        setEventsList(list || []);
        setLoading(false);
      })
      .catch(function() {
        setLoading(false);
      });
  }, []);

  var handleExport = function() {
    var url = AdminApi.getExportUrl(0, Date.now());
    var token = AdminAuth.getToken();
    if (token) {
      url += '&token=' + encodeURIComponent(token);
    }
    window.location.href = url;
  };

  if (loading) return React.createElement('p', { style: { color: 'var(--text-muted)' } }, 'Cargando...');

  return React.createElement('div', {
    style: {
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-sm)',
      padding: '20px'
    }
  },
    React.createElement('div', {
      style: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px'
      }
    },
      React.createElement('h3', {
        style: {
          fontFamily: 'Oswald, sans-serif',
          fontSize: '1.2rem',
          margin: '0',
          color: 'var(--text-primary)',
          letterSpacing: '1px'
        }
      }, '📝 Eventos Recientes'),
      React.createElement('button', {
        onClick: handleExport,
        style: {
          padding: '8px 16px',
          background: 'var(--gold)',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          fontFamily: 'Oswald, sans-serif',
          fontSize: '0.9rem',
          cursor: 'pointer'
        }
      }, '📥 Exportar CSV')
    ),
    eventsList.length === 0
      ? React.createElement('p', { style: { color: 'var(--text-muted)', fontStyle: 'italic' } }, 'Sin eventos registrados')
      : React.createElement('table', {
          style: {
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '0.85rem'
          }
        },
          React.createElement('thead', null,
            React.createElement('tr', {
              style: {
                borderBottom: '2px solid var(--border)',
                color: 'var(--text-secondary)',
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                fontWeight: 600
              }
            },
              React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, 'Timestamp'),
              React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, 'Tipo'),
              React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, 'Actor'),
              React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, 'Datos')
            )
          ),
          React.createElement('tbody', null,
            eventsList.slice(0, 50).map(function(evt, idx) {
              return React.createElement('tr', {
                key: idx,
                style: {
                  borderBottom: '1px solid var(--border)',
                  color: 'var(--text-primary)',
                  background: idx % 2 === 0 ? 'transparent' : 'rgba(255, 255, 255, 0.02)'
                }
              },
                React.createElement('td', { style: { padding: '8px 0', fontSize: '0.75rem', color: 'var(--text-muted)' } }, new Date(evt.timestamp).toLocaleString()),
                React.createElement('td', { style: { padding: '8px 0' } }, evt.event_type || '-'),
                React.createElement('td', { style: { padding: '8px 0' } }, evt.actor || '-'),
                React.createElement('td', { style: { padding: '8px 0', fontSize: '0.75rem', color: 'var(--text-muted)' } }, JSON.stringify(evt.payload || {}).substring(0, 40) + '...')
              );
            })
          )
        )
  );
}

// ============================================================
// ADMINS TAB
// ============================================================
function AdminsTab() {
  return React.createElement(AdminUserManager, {});
}
