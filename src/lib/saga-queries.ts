import { queryOptions } from '@tanstack/react-query';
import { getLibrary,getEpisode } from './saga.functions';
export const libraryQuery=()=>queryOptions({queryKey:['library'],queryFn:()=>getLibrary(),staleTime:30000});
export const episodeQuery=(sagaId:string,number:number,studio=false)=>queryOptions({queryKey:['episode',sagaId,number,studio],queryFn:()=>getEpisode({data:{sagaId,number,studio}}),staleTime:30000});