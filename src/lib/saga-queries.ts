import { queryOptions } from '@tanstack/react-query';
import { getLibrary,getEpisode,getPublicLibrary,getPublicEpisode } from './saga.functions';
export const libraryQuery=()=>queryOptions({queryKey:['library'],queryFn:()=>getLibrary(),staleTime:30000});
export const episodeQuery=(sagaId:string,number:number,studio=false)=>queryOptions({queryKey:['episode',sagaId,number,studio],queryFn:()=>getEpisode({data:{sagaId,number,studio}}),staleTime:30000});
export const publicLibraryQuery=()=>queryOptions({queryKey:['public-library'],queryFn:()=>getPublicLibrary(),staleTime:30000});
export const publicEpisodeQuery=(sagaId:string,number:number)=>queryOptions({queryKey:['public-episode',sagaId,number],queryFn:()=>getPublicEpisode({data:{sagaId,number}}),staleTime:30000});