import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import { AuthContext } from './AuthContext';

export const ReadingListContext = createContext();

export const STORAGE_KEY = 'readingList';
export const GUEST_STORAGE_KEY = 'guest_reading_list';

export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const bookToAdd = action.payload || action.book;
      if (!bookToAdd) return state;

      const bookId = bookToAdd.id ?? action.id;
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

function getInitialState() {
  if (typeof window === 'undefined') {
    return [];
  }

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
  const auth = useContext(AuthContext);
  const currentUserId = auth?.user?.id ?? null;

  const [readingList, dispatch] = useReducer(
    readingListReducer,
    [],
    getInitialState
  );

  const prevUserIdRef = useRef(currentUserId);

  // Merge guest's localStorage reading list into account on login, and reset active list on logout
  useEffect(() => {
    const prevUserId = prevUserIdRef.current;

    if (currentUserId && currentUserId !== prevUserId) {
      const userStorageKey = `reading_list_user_${currentUserId}`;

      let guestList = [];
      try {
        const storedGuest =
          localStorage.getItem(GUEST_STORAGE_KEY) ||
          localStorage.getItem(STORAGE_KEY);
        guestList = storedGuest ? JSON.parse(storedGuest) : [];
      } catch {
        guestList = [];
      }

      let accountList = [];
      try {
        const storedAccount = localStorage.getItem(userStorageKey);
        accountList = storedAccount ? JSON.parse(storedAccount) : [];
      } catch {
        accountList = [];
      }

      const mergedMap = new Map();
      accountList.forEach((item) => {
        const id = item.id ?? item;
        mergedMap.set(id, item);
      });
      guestList.forEach((item) => {
        const id = item.id ?? item;
        if (!mergedMap.has(id)) {
          mergedMap.set(id, item);
        }
      });

      const mergedList = Array.from(mergedMap.values());

      try {
        localStorage.setItem(userStorageKey, JSON.stringify(mergedList));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedList));
        localStorage.removeItem(GUEST_STORAGE_KEY);
      } catch (err) {
        console.warn('Could not persist merged reading list:', err);
      }

      dispatch({ type: 'SET_LIST', payload: mergedList });
    } else if (!currentUserId && prevUserId) {
      // Clear active reading list on logout so previous user's items do not leak into guest storage
      try {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(GUEST_STORAGE_KEY);
      } catch (err) {
        console.warn('Could not clear reading list on logout:', err);
      }
      dispatch({ type: 'CLEAR_LIST' });
    }

    prevUserIdRef.current = currentUserId;
  }, [currentUserId]);

  // Persist reading list state to localStorage on every change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList));

      if (currentUserId) {
        localStorage.setItem(
          `reading_list_user_${currentUserId}`,
          JSON.stringify(readingList)
        );
      } else {
        localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(readingList));
      }
    } catch (error) {
      console.warn('Could not persist reading list to localStorage:', error);
    }
  }, [readingList, currentUserId]);

  const addBook = useCallback((book) => {
    dispatch({ type: 'ADD_BOOK', payload: book });
  }, []);

  const removeBook = useCallback((id) => {
    dispatch({ type: 'REMOVE_BOOK', payload: id });
  }, []);

  const clearList = useCallback(() => {
    dispatch({ type: 'CLEAR_LIST' });
  }, []);

  const isInReadingList = useCallback(
    (id) => readingList.some((book) => (book.id ?? book) === id),
    [readingList]
  );

  const mergeOnLogin = useCallback(
    (targetUser) => {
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
    },
    [auth?.user]
  );

  const value = useMemo(
    () => ({
      readingList,
      count: readingList.length,
      dispatch,
      addBook,
      removeBook,
      clearList,
      isInReadingList,
      mergeOnLogin,
    }),
    [
      readingList,
      addBook,
      removeBook,
      clearList,
      isInReadingList,
      mergeOnLogin,
    ]
  );

  return (
    <ReadingListContext.Provider value={value}>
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
