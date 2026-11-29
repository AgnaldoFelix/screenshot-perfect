import { createContext,useContext,useEffect,useState,type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useRouter } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
const AuthContext=createContext<{user:User|null;loading:boolean}>({user:null,loading:true});
export function AuthProvider({children}:{children:ReactNode}){const [user,setUser]=useState<User|null>(null);const [loading,setLoading]=useState(true);const router=useRouter();const queryClient=useQueryClient();useEffect(()=>{supabase.auth.getSession().then(({data})=>{setUser(data.session?.user??null);setLoading(false);});const {data}=supabase.auth.onAuthStateChange((event,session)=>{if(event==='INITIAL_SESSION'){setUser(session?.user??null);setLoading(false);return;}if(!['SIGNED_IN','SIGNED_OUT','USER_UPDATED'].includes(event))return;setUser(session?.user??null);if(event==='SIGNED_OUT')queryClient.clear();else queryClient.invalidateQueries();router.invalidate();});return ()=>data.subscription.unsubscribe();},[router,queryClient]);return <AuthContext.Provider value={{user,loading}}>{children}</AuthContext.Provider>;}
export const useAuth=()=>useContext(AuthContext);