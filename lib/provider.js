export function providerConfig(env=process.env){
 if(env.LLM_PROVIDER==='gemini')return {key:env.GEMINI_API_KEY||'',model:env.GEMINI_MODEL||'gemini-3.5-flash',baseUrl:'https://generativelanguage.googleapis.com/v1beta/openai'};
 return {key:env.LLM_API_KEY||'',model:env.LLM_MODEL||'',baseUrl:env.LLM_BASE_URL||''};
}
