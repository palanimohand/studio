import { config } from 'dotenv';
config();

import '@/ai/flows/identify-high-risk-zones.ts';
import '@/ai/flows/analyze-crowd-image.ts';
import '@/ai/flows/find-best-exit-route.ts';
import '@/ai/flows/deploy-resources.ts';
