import React, { createContext, useContext, useReducer, useEffect } from 'react';

export const ReadingListContext = createContext();

export const STORAGE_KEY = 'readingList';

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

    default:
      return state;
  }
}

// Helper to restore initial state from localStorage
function getInitialState() {
  try {
    const stored =
      localStorage.getItem(STORAGE_KEY) || localStorage.getItem('reading_list');
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.warn('Could not restore reading list from localStorage:', error);
    return [];
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    [],
    getInitialState
  );

  // Persist reading list state to localStorage on every change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList));
    } catch (error) {
      console.warn('Could not persist reading list to localStorage:', error);
    }
  }, [readingList]);

  // Convenience helper actions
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

  return (
    <ReadingListContext.Provider
      value={{
        readingList,
        dispatch,
        addBook,
        removeBook,
        clearList,
        isInReadingList,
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
