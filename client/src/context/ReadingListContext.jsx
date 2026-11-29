import React, { createContext, useContext, useReducer, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';

export const ReadingListContext = createContext();

export const STORAGE_KEY = 'readingList';
export const GUEST_STORAGE_KEY = 'guest_reading_list';

export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const bookToAdd = action.payload || action.book;
      if (!bookToAdd) return state;

      const bookId = bookToAdd.id ?? action.id;
      // Prevent duplicate additions
      const alreadyExists = state.some((item) => (item.id ?? item) === bookId);
      if (alreadyExists) {
        return state;
      }
      return [...state, bookToAdd];
    }

    case 'REMOVE_BOOK': {
      const targetId = action.payload?.id ?? action.payload ?? action.id;
      return state.filter((item) => (item.id ?? item) !== targetId);
    }

    case 'CLEAR_LIST': {
      return [];
    }

    case 'MERGE_LIST': {
      const incoming = action.payload || [];
      const existingIds = new Set(state.map((item) => item.id ?? item));
      const deduplicatedIncoming = incoming.filter(
        (item) => !existingIds.has(item.id ?? item)
      );
      return [...state, ...deduplicatedIncoming];
    }

    case 'SET_LIST': {
      return action.payload || [];
    }

    default:
      return state;
  }
}

// Helper to restore initial state from localStorage
function getInitialState() {
  try {
    const stored =
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem('reading_list') ||
      localStorage.getItem(GUEST_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.warn('Could not restore reading list from localStorage:', error);
    return [];
  }
}

export function ReadingListProvider({ children }) {
  // Safe extraction of auth context if wrapped in AuthProvider
  let auth = null;
  try {
    auth = useAuth();
  } catch {
    auth = null;
  }

  const [readingList, dispatch] = useReducer(
    readingListReducer,
    [],
    getInitialState
  );

  const prevUserIdRef = useRef(null);

  // Stretch Task: Merge guest's localStorage reading list into their account on login
  useEffect(() => {
    const currentUser = auth?.user;
    const currentUserId = currentUser?.id;
    const prevUserId = prevUserIdRef.current;

    // Detect user login transition (from no user to logged-in user)
    if (currentUserId && currentUserId !== prevUserId) {
      const userStorageKey = `reading_list_user_${currentUserId}`;

      // 1. Retrieve the guest's reading list accumulated prior to login
      let guestList = [];
      try {
        const storedGuest =
          localStorage.getItem(GUEST_STORAGE_KEY) ||
          localStorage.getItem(STORAGE_KEY);
        guestList = storedGuest ? JSON.parse(storedGuest) : [];
      } catch {
        guestList = [];
      }

      // 2. Retrieve any previously stored reading list for this user account
      let accountList = [];
      try {
        const storedAccount = localStorage.getItem(userStorageKey);
        accountList = storedAccount ? JSON.parse(storedAccount) : [];
      } catch {
        accountList = [];
      }

      // 3. Merge both lists with deduplication by book ID
      const mergedMap = new Map();
      // First add account list
      accountList.forEach((item) => {
        const id = item.id ?? item;
        mergedMap.set(id, item);
      });
      // Then merge guest list
      guestList.forEach((item) => {
        const id = item.id ?? item;
        if (!mergedMap.has(id)) {
          mergedMap.set(id, item);
        }
      });

      const mergedList = Array.from(mergedMap.values());

      // 4. Save merged list to account storage and active storage
      try {
        localStorage.setItem(userStorageKey, JSON.stringify(mergedList));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedList));
        // Clear guest-only storage now that it has been merged
        localStorage.removeItem(GUEST_STORAGE_KEY);
      } catch (err) {
        console.warn('Could not persist merged reading list:', err);
      }

      // 5. Update state with merged list
      dispatch({ type: 'SET_LIST', payload: mergedList });
    }

    // Update ref tracker
    prevUserIdRef.current = currentUserId;
  }, [auth?.user?.id]);

  // Persist reading list state on every change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList));

      // If user is logged in, also update their account-specific list
      if (auth?.user?.id) {
        localStorage.setItem(
          `reading_list_user_${auth.user.id}`,
          JSON.stringify(readingList)
        );
      } else {
        // If guest, track in guest storage
        localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(readingList));
      }
    } catch (error) {
      console.warn('Could not persist reading list to localStorage:', error);
    }
  }, [readingList, auth?.user?.id]);

  // Helper actions
  const addBook = (book) => {
    dispatch({ type: 'ADD_BOOK', payload: book });
  };

  const removeBook = (id) => {
    dispatch({ type: 'REMOVE_BOOK', payload: id });
  };

  const clearList = () => {
    dispatch({ type: 'CLEAR_LIST' });
  };

  const isInReadingList = (id) => {
    return readingList.some((book) => (book.id ?? book) === id);
  };

  // Explicit merge function callable upon login event
  const mergeOnLogin = (targetUser) => {
    const user = targetUser || auth?.user;
    if (!user || !user.id) return;

    const userStorageKey = `reading_list_user_${user.id}`;
    let accountItems = [];
    try {
      const stored = localStorage.getItem(userStorageKey);
      accountItems = stored ? JSON.parse(stored) : [];
    } catch {
      accountItems = [];
    }

    dispatch({ type: 'MERGE_LIST', payload: accountItems });
  };

  return (
    <ReadingListContext.Provider
      value={{
        readingList,
        dispatch,
        addBook,
        removeBook,
        clearList,
        isInReadingList,
        mergeOnLogin,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error('useReadingList must be used within a ReadingListProvider');
  }
  return context;
}

export default ReadingListContext;
