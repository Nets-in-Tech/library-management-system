import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { AuthContext } from './AuthContext';

export const ReadingListContext = createContext();
export const STORAGE_KEY = 'readingList';
export const GUEST_STORAGE_KEY = 'guest_reading_list';

const readStorage = (key) => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const book = action.payload || action.book;
      if (!book) return state;
      const id = book.id ?? action.id;
      return state.some((item) => (item.id ?? item) === id) ? state : [...state, book];
    }
    case 'REMOVE_BOOK': {
      const targetId = action.payload?.id ?? action.payload ?? action.id;
      return state.filter((item) => (item.id ?? item) !== targetId);
    }
    case 'CLEAR_LIST':
      return [];
    case 'MERGE_LIST': {
      const incoming = action.payload || [];
      const seen = new Set(state.map((item) => item.id ?? item));
      return [...state, ...incoming.filter((item) => !seen.has(item.id ?? item))];
    }
    case 'SET_LIST':
      return action.payload || [];
    default:
      return state;
  }
}

function getInitialState() {
  for (const key of [STORAGE_KEY, 'reading_list', GUEST_STORAGE_KEY]) {
    const items = readStorage(key);
    if (items.length > 0) return items;
  }
  return [];
}

export function ReadingListProvider({ children }) {
  const auth = useContext(AuthContext);
  const currentUserId = auth?.user?.id ?? null;
  const [readingList, dispatch] = useReducer(readingListReducer, [], getInitialState);
  const prevUserIdRef = useRef(currentUserId);

  useEffect(() => {
    const prevUserId = prevUserIdRef.current;
    if (currentUserId && currentUserId !== prevUserId) {
      const userKey = `reading_list_user_${currentUserId}`;
      const guestStored = readStorage(GUEST_STORAGE_KEY);
      const guestItems = guestStored.length ? guestStored : readStorage(STORAGE_KEY);
      const mergedMap = new Map();
      [...readStorage(userKey), ...guestItems].forEach((item) => {
        const id = item.id ?? item;
        if (!mergedMap.has(id)) mergedMap.set(id, item);
      });
      const mergedList = Array.from(mergedMap.values());
      try {
        localStorage.setItem(userKey, JSON.stringify(mergedList));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedList));
        localStorage.removeItem(GUEST_STORAGE_KEY);
      } catch (err) {
        console.warn('Could not persist merged reading list:', err);
      }
      dispatch({ type: 'SET_LIST', payload: mergedList });
    } else if (!currentUserId && prevUserId) {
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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList));
      localStorage.setItem(currentUserId ? `reading_list_user_${currentUserId}` : GUEST_STORAGE_KEY, JSON.stringify(readingList));
    } catch (err) {
      console.warn('Could not persist reading list:', err);
    }
  }, [readingList, currentUserId]);

  const addBook = useCallback((book) => dispatch({ type: 'ADD_BOOK', payload: book }), []);
  const removeBook = useCallback((id) => dispatch({ type: 'REMOVE_BOOK', payload: id }), []);
  const clearList = useCallback(() => dispatch({ type: 'CLEAR_LIST' }), []);
  const isInReadingList = useCallback((id) => readingList.some((b) => (b.id ?? b) === id), [readingList]);
  const mergeOnLogin = useCallback((targetUser) => {
    const user = targetUser || auth?.user;
    if (user?.id) dispatch({ type: 'MERGE_LIST', payload: readStorage(`reading_list_user_${user.id}`) });
  }, [auth?.user]);

  const value = useMemo(
    () => ({ readingList, count: readingList.length, dispatch, addBook, removeBook, clearList, isInReadingList, mergeOnLogin }),
    [readingList, addBook, removeBook, clearList, isInReadingList, mergeOnLogin]
  );

  return <ReadingListContext.Provider value={value}>{children}</ReadingListContext.Provider>;
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) throw new Error('useReadingList must be used within a ReadingListProvider');
  return context;
}

export default ReadingListContext;
