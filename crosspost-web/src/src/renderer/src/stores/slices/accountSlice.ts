import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export type PlatformType = 'wechat' | 'zhihu' | 'bilibili' | 'xiaohongshu'

interface Account {
  id: string
  platform: PlatformType
  name: string
  avatar?: string
  isConnected: boolean
  connectedAt?: string
}

interface AccountState {
  accounts: Account[]
  isLoading: boolean
}

const initialState: AccountState = {
  accounts: [
    { id: '1', platform: 'wechat', name: '公众号', isConnected: false },
    { id: '2', platform: 'zhihu', name: '知乎', isConnected: false },
    { id: '3', platform: 'bilibili', name: 'B站', isConnected: false },
    { id: '4', platform: 'xiaohongshu', name: '小红书', isConnected: false }
  ],
  isLoading: false
}

const accountSlice = createSlice({
  name: 'account',
  initialState,
  reducers: {
    setAccountConnected: (
      state,
      action: PayloadAction<{ id: string; isConnected: boolean; name?: string }>
    ) => {
      const account = state.accounts.find((a) => a.id === action.payload.id)
      if (account) {
        account.isConnected = action.payload.isConnected
        if (action.payload.name) {
          account.name = action.payload.name
        }
        if (action.payload.isConnected) {
          account.connectedAt = new Date().toISOString()
        }
      }
    },
    setIsLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload
    }
  }
})

export const { setAccountConnected, setIsLoading } = accountSlice.actions
export default accountSlice.reducer
