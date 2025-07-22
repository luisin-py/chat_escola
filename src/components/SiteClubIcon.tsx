import React from 'react';
import iconeSiteClub from '../../icone site club.png';
import iconeSiteClub2 from '../../2 icone site club.png';

interface SiteClubIconProps {
  size?: number;
  className?: string;
  iconType?: 'default' | 'alt';
}

const SiteClubIcon: React.FC<SiteClubIconProps> = ({ size = 32, className = '', iconType = 'default' }) => (
  <img
    src={iconType === 'alt' ? iconeSiteClub2 : iconeSiteClub}
    alt="Site Club"
    width={size}
    height={size}
    className={className}
    style={{ display: 'block' }}
  />
);

export default SiteClubIcon; 