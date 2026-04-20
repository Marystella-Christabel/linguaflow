import React, { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/authSlice';
import { Settings, LogOut, ChevronDown } from 'lucide-react';

const Header = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Close menu on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleLogout = () => {
    setMenuOpen(false);
    dispatch(logout());
  };

  return (
    <header style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '16px 20px',
      height: 'var(--header-height, 88px)',
      borderBottom: '1px solid var(--color-border)',
      background: 'rgba(5, 0, 0, 0.7)',
      backdropFilter: 'blur(12px)',
      position: 'sticky',
      top: 0,
      zIndex: 10,
    }}>
      <div style={{
        fontSize: '28px',
        fontWeight: '700',
        background: 'linear-gradient(45deg, var(--color-blue), var(--color-yellow))',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        letterSpacing: '-1px'
      }}>
        Linguaflow
      </div>

      <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
        <button style={iconButtonStyle} title="Settings">
          <Settings size={20} color="var(--color-text-secondary)" />
        </button>

        {/* User Menu */}
        <div ref={menuRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              ...avatarButtonStyle,
              boxShadow: menuOpen ? '0 0 0 2px var(--color-blue)' : 'none',
            }}
            id="user-menu-btn"
          >
            <span style={avatarStyle}>
              {getInitials(user?.fullName)}
            </span>
            <ChevronDown
              size={14}
              color="var(--color-text-secondary)"
              style={{
                transition: 'transform 0.2s',
                transform: menuOpen ? 'rotate(180deg)' : 'rotate(0)',
              }}
            />
          </button>

          {/* Dropdown */}
          {menuOpen && (
            <div style={dropdownStyle}>
              <div style={dropdownHeaderStyle}>
                <span style={{ ...avatarStyle, width: '36px', height: '36px', fontSize: '14px' }}>
                  {getInitials(user?.fullName)}
                </span>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '14px', color: 'var(--color-text-primary)' }}>
                    {user?.fullName}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', opacity: 0.7 }}>
                    {user?.email}
                  </div>
                </div>
              </div>
              <div style={dividerStyle} />
              <button
                onClick={handleLogout}
                style={dropdownItemStyle}
                id="logout-btn"
              >
                <LogOut size={16} />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

const iconButtonStyle = {
  background: 'transparent',
  border: '1px solid var(--color-border)',
  borderRadius: '50%',
  width: '40px',
  height: '40px',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  cursor: 'pointer',
  transition: 'all 0.2s',
};

const avatarButtonStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  background: 'transparent',
  border: '1px solid var(--color-border)',
  borderRadius: '24px',
  padding: '4px 12px 4px 4px',
  cursor: 'pointer',
  transition: 'all 0.2s',
};

const avatarStyle = {
  width: '32px',
  height: '32px',
  borderRadius: '50%',
  background: 'linear-gradient(135deg, var(--color-blue), var(--color-yellow))',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '13px',
  fontWeight: '700',
  color: '#000',
  letterSpacing: '0.5px',
};

const dropdownStyle = {
  position: 'absolute',
  top: 'calc(100% + 8px)',
  right: '0',
  width: 'max-content',
  minWidth: '240px',
  maxWidth: 'calc(100vw - 32px)',
  background: 'rgba(15, 23, 42, 0.95)',
  backdropFilter: 'blur(20px)',
  border: '1px solid var(--color-border)',
  borderRadius: '16px',
  padding: '8px',
  boxShadow: '0 12px 40px rgba(0, 0, 0, 0.6)',
  animation: 'menuFadeIn 0.2s ease',
  zIndex: 100,
};

const dropdownHeaderStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  padding: '12px',
};

const dividerStyle = {
  height: '1px',
  background: 'var(--color-border)',
  margin: '4px 0',
};

const dropdownItemStyle = {
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  padding: '12px',
  background: 'transparent',
  border: 'none',
  borderRadius: '10px',
  color: '#fb7185',
  fontSize: '14px',
  fontFamily: 'inherit',
  cursor: 'pointer',
  transition: 'background 0.2s',
};

// Inject hover styles
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `
    header button:hover {
      background: var(--color-bg-hover) !important;
      border-color: var(--color-blue) !important;
    }
    @keyframes menuFadeIn {
      from { opacity: 0; transform: translateY(-6px) scale(0.97); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    #logout-btn:hover {
      background: rgba(255, 51, 51, 0.1) !important;
    }
    
    @media (max-width: 768px) {
      header {
        padding: 12px 16px !important;
      }
      header div:first-child {
        font-size: 22px !important;
      }
      .avatar-btn-text {
        display: none;
      }
    }
  `;
  document.head.appendChild(style);
}

export default Header;
