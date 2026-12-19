export function sanitizeShortlist(value,models){if(!Array.isArray(value))return [];const valid=new Set(models.map(x=>x.slug));return [...new Set(value.filter(x=>typeof x==='string'&&valid.has(x)))].slice(0,3);}
export function toggleShortlist(value,slug,models){const slugs=sanitizeShortlist(value,models);if(!models.some(x=>x.slug===slug))return {slugs,changed:false,limitReached:false};if(slugs.includes(slug))return {slugs:slugs.filter(x=>x!==slug),changed:true,limitReached:false};if(slugs.length>=3)return {slugs,changed:false,limitReached:true};return {slugs:[...slugs,slug],changed:true,limitReached:false};}
export function batteryReading(profile,hours){if(!profile||!Number.isFinite(profile.deviceHours)||!Number.isFinite(profile.totalHours)||profile.deviceHours<=0||profile.totalHours<profile.deviceHours)return null;const requested=Number(hours);if(!Number.isFinite(requested))return null;const day=Math.min(18,Math.max(4,Math.round(requested*2)/2));return {day,deviceHours:profile.deviceHours,totalHours:profile.totalHours,reserveHours:profile.totalHours-profile.deviceHours,deviceShare:profile.deviceHours/profile.totalHours*100,withinStatedMaximum:day<=profile.deviceHours,marginHours:Math.round((profile.deviceHours-day)*10)/10};}
export function initialComparison(params,stored,models,fallback=[]){
 if(params.has('models'))return sanitizeShortlist((params.get('models')||'').split(','),models);
 if(Array.isArray(stored))return sanitizeShortlist(stored,models);
 return sanitizeShortlist(fallback,models);
}
