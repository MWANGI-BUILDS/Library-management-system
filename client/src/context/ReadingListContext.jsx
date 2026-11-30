import { createContext, useContext, useEffect, useMemo, useReducer } from "react";

const STORAGE_KEY = "reading_list";
const ReadingListContext = createContext(null);

export function readingListReducer(state, action) {
  switch (action.type) {
    case "ADD_BOOK":
      return state.some((book) => book.id === action.book.id)
        ? state
        : [...state, action.book];
    case "REMOVE_BOOK":
      return state.filter((book) => book.id !== action.bookId);
    case "CLEAR_LIST":
      return [];
    default:
      return state;
  }
}

function restoreReadingList() {
  try {
    const savedList = localStorage.getItem(STORAGE_KEY);
    if (!savedList) return [];
    const parsedList = JSON.parse(savedList);
    if (!Array.isArray(parsedList)) throw new Error("Saved reading list is not an array");
    return parsedList;
  } catch (error) {
    console.error("Could not restore the saved reading list:", error);
    return [];
  }
}

export function ReadingListProvider({ children }) {
  const [books, dispatch] = useReducer(readingListReducer, undefined, restoreReadingList);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    } catch (error) {
      console.error("Could not save the reading list:", error);
    }
  }, [books]);

  const value = useMemo(() => ({
    books,
    addBook: (book) => dispatch({ type: "ADD_BOOK", book }),
    removeBook: (bookId) => dispatch({ type: "REMOVE_BOOK", bookId }),
    clearList: () => dispatch({ type: "CLEAR_LIST" }),
  }), [books]);

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error("useReadingList must be used within a ReadingListProvider");
  }
  return context;
}
