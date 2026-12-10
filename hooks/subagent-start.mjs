#!/usr/bin/env node
// SubagentStart hook. Gives every agent Claude starts the project's lessons, so a rule
// learned the hard way does not depend on the parent remembering to pass it on.
import { lessons } from './lessons.mjs';

const text = lessons();
if (text) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SubagentStart', additionalContext: text } }));
