import { configureStore } from '@reduxjs/toolkit'
import editorReducer from './slices/editorSlice'
import publishReducer from './slices/publishSlice'
import accountReducer from './slices/accountSlice'

export const store = configureStore({
  reducer: {
    editor: editorReducer,
    publish: publishReducer,
    account: accountReducer
  }
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
