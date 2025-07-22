import React from 'react';
import { User } from '../types/auth';

interface UserInfoProps {
  user: User;
  onLogout: () => void;
}

const UserInfo: React.FC<UserInfoProps> = ({ user, onLogout }) => {
  return (
    <div className="user-info">
      <div className="user-details">
        <span className="user-avatar" style={{ background: '#111', width: 28, height: 28, borderRadius: '50%', display: 'inline-block' }}></span>
        <div className="user-text">
          <span className="user-email">{user.email}</span>
          <span className="user-status">Online</span>
        </div>
      </div>
      <button onClick={onLogout} className="logout-button">
        Sair
      </button>
    </div>
  );
};

export default UserInfo; 