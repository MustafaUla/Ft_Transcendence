import { authFetch } from "../utils/authFetch";

export interface UserProfile {
  id: string;
  username: string;
  name?: string;
  surname?: string;
  email?: string;
  profilePhotoUrl?: string;
  twoFactor?: boolean;
  stats?: {
    playedGames?: number;
    wonGames?: number;
    lostGames?: number;
  };
}

type Listener<T> = (state: T) => void;

export interface GlobalState {
  user: UserProfile | null;
  isOnline: boolean;
  [key: string]: any;
}

let state: GlobalState = {
  user: null,
  isOnline: false,
};

const listeners: Set<Listener<GlobalState>> = new Set();

export const useStore = {
  getState(): GlobalState {
    return state;
  },

  setState(partial: Partial<GlobalState>): void {
    state = { ...state, ...partial };
    listeners.forEach(listener => listener(state));
  },

  subscribe(callback: Listener<GlobalState>): () => void {
    listeners.add(callback);
    return () => listeners.delete(callback);
  },

  clearListeners(): void {
    listeners.clear();
  },

  reset(): void {
    state = {
      user: null,
      isOnline: false,
    };
    listeners.forEach(listener => listener(state));
  },
};

function setUser(user: UserProfile | null) {
  useStore.setState({ user });
}

export async function fetchAndSetCurrentUser(): Promise<UserProfile | null> {

  try {
    const res = await authFetch("/api/profile");

    const { user }: { user: UserProfile } = await res.json();

    try {
      const photoRes = await authFetch("/api/profile/photo");

      if (photoRes.ok) {
        user.profilePhotoUrl = photoRes.url;
      }
    } catch (photoErr) {
      console.warn("Profil fotoğrafı alınamadı:", photoErr);
    }
    setUser(user);
    return user;
  } catch (error) {
    console.error("Kullanıcı bilgisi alınırken hata:", error);
    setUser(null);
    return null;
  }
}
