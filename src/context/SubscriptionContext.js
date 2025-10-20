// context/SubscriptionContext.js
"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { useSession } from "next-auth/react";

const SubscriptionContext = createContext();

function normalizeSubscription(value) {
  if (!value) return null;
  const v = String(value).trim();
  if (v === "غیر فعال" || v.toLowerCase() === "inactive" || v === "none")
    return null;
  return v;
}

export const SubscriptionProvider = ({ children }) => {
  const { data: session, update } = useSession();
  const [subscription, setSubscription] = useState(
    normalizeSubscription(session?.user?.subscription)
  );
  const [subscriptionExpiresAt, setSubscriptionExpiresAt] = useState(
    session?.user?.subscriptionExpiresAt
      ? new Date(session.user.subscriptionExpiresAt)
      : null
  );

  useEffect(() => {
    if (session) {
      setSubscription(normalizeSubscription(session.user?.subscription));
      setSubscriptionExpiresAt(
        session.user?.subscriptionExpiresAt
          ? new Date(session.user.subscriptionExpiresAt)
          : null
      );
    }
  }, [session]);

  return (
    <SubscriptionContext.Provider
      value={{
        subscription,
        setSubscription,
        subscriptionExpiresAt,
        setSubscriptionExpiresAt,
        update,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = () => useContext(SubscriptionContext);
