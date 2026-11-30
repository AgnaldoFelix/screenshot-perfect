import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { useAuth } from './auth-provider';
import { Button } from './ui/button';
export function RequireAuth({children}:{children:ReactNode}){const {user,loading}=useAuth();if(loading)return <div className="loading-page">Abrindo o gibi…</div>;if(!user)return <div className="empty-state"><h2 className="section-title">Seu universo é privado</h2><p>Entre para ver suas sagas e personagens.</p><Button asChild><Link to="/auth">Entrar</Link></Button></div>;return <>{children}</>;}
