import React from 'react';
import logo from '../assets/sonder-logo.png';

export default function Brand() {
  return <a className="brand" href="./">
    <img className="brand-logo" src={logo} alt="" width="36" height="36" />
    sonder<span className="brand-dot">.</span>
  </a>;
}
