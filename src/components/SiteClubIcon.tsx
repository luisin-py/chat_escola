import React from 'react';
import iconeSiteClub from '../../icone site club.png';

interface SiteClubIconProps {
  size?: number;
  className?: string;
}

const SiteClubIcon: React.FC<SiteClubIconProps> = ({ size = 32, className = '' }) => (
  <img
    src={iconeSiteClub}
    alt="Site Club"
    width={size}
    height={size}
    className={className}
    style={{ display: 'block' }}
  />
);

export default SiteClubIcon; 