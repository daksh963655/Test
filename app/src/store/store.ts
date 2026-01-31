import { configureStore } from "@reduxjs/toolkit";
import kanbanReducer from "../Slices/kanban";
import treeReducer from "../Slices/tree";

export const store = configureStore({
  reducer: {
    kanban: kanbanReducer,
    tree: treeReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
