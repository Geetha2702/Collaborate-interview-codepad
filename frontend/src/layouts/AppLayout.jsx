import React from 'react';
import Sidebar from '../components/Sidebar';

const AppLayout = ({ children }) => {
  return <Sidebar>{children}</Sidebar>;
};

export default AppLayout;
