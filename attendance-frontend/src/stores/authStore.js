import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { auth, db } from '../services/firebaseClient'
import { 
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword
} from 'firebase/auth'
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore'

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      profile: null,
      loading: true,
      
      // Initialize auth state
      initialize: async () => {
        return new Promise((resolve) => {
          const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
              await get().fetchProfile(user.uid)
            } else {
              set({ user: null, profile: null })
            }
            set({ loading: false })
            unsubscribe()
            resolve()
          })
        })
      },
      
      // Fetch user profile with role
      fetchProfile: async (userId) => {
        try {
          const profileDoc = await getDoc(doc(db, 'profiles', userId))
          if (profileDoc.exists()) {
            const profile = { id: profileDoc.id, ...profileDoc.data() }
            set({ user: auth.currentUser, profile })
            return profile
          } else {
            // Create profile if it doesn't exist
            const userDoc = await getDoc(doc(db, 'users', userId))
            if (userDoc.exists()) {
              const userData = userDoc.data()
              const newProfile = {
                id: userId,
                first_name: userData.firstName,
                last_name: userData.lastName,
                email: userData.email,
                role: userData.role,
                created_at: serverTimestamp(),
                updated_at: serverTimestamp()
              }
              await setDoc(doc(db, 'profiles', userId), newProfile)
              set({ user: auth.currentUser, profile: newProfile })
              return newProfile
            }
          }
          return null
        } catch (error) {
          console.error('Profile fetch error:', error)
          return null
        }
      },
      
      // Sign in
      signIn: async (email, password) => {
        try {
          const userCredential = await signInWithEmailAndPassword(auth, email, password)
          const user = userCredential.user
          const profile = await get().fetchProfile(user.uid)
          return { user, profile }
        } catch (error) {
          console.error('Sign in error:', error)
          throw error
        }
      },
      
      // Sign out
      signOut: async () => {
        try {
          await firebaseSignOut(auth)
          set({ user: null, profile: null })
        } catch (error) {
          console.error('Sign out error:', error)
        }
      },
      
      // Update profile
      updateProfile: async (updates) => {
        try {
          const userId = get().user?.uid
          if (!userId) throw new Error('User not authenticated')
          
          const profileRef = doc(db, 'profiles', userId)
          await updateDoc(profileRef, {
            ...updates,
            updated_at: serverTimestamp()
          })
          
          const updatedProfile = { ...get().profile, ...updates }
          set({ profile: updatedProfile })
          return updatedProfile
        } catch (error) {
          console.error('Profile update error:', error)
          throw error
        }
      },
      
      // Check if user has specific role
      hasRole: (role) => {
        const { profile } = get()
        return profile?.role === role
      },
      
      // Check if user has any of the specified roles
      hasAnyRole: (roles) => {
        const { profile } = get()
        return roles.includes(profile?.role)
      },
      
      // Get user's full name
      getFullName: () => {
        const { profile } = get()
        if (!profile) return ''
        return `${profile.first_name} ${profile.last_name}`.trim()
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        profile: state.profile
      })
    }
  )
)

// Set up auth state listener
onAuthStateChanged(auth, async (user) => {
  const { fetchProfile } = useAuthStore.getState()
  
  if (user) {
    await fetchProfile(user.uid)
  } else {
    useAuthStore.setState({ user: null, profile: null })
  }
})

export default useAuthStore
