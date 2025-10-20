// src/app/context/WalletContext.js
"use client";

import React, { createContext, useContext, useState } from "react";

const WalletContext = createContext();

export const WalletProvider = ({ children }) => {
  const [wallet, setWallet] = useState(0);
  const [transactions, setTransactions] = useState([]);

  return (
    <WalletContext.Provider value={{ wallet, setWallet, transactions, setTransactions }}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => useContext(WalletContext);
