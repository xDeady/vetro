// Central widget registration — imported once by App.jsx.
import { registerWidget } from './WidgetRegistry';
import '../widgets/widgets-shared.css';

import todo from '../widgets/todo';
import notes from '../widgets/notes';
import pomodoro from '../widgets/pomodoro';
import countdown from '../widgets/countdown';
import calendar from '../widgets/calendar';
import bookmarks from '../widgets/bookmarks';
import topsites from '../widgets/topsites';
import history from '../widgets/history';
import rss from '../widgets/rss';
import crypto from '../widgets/crypto';
import quote from '../widgets/quote';

[
  todo, notes, pomodoro, countdown, calendar,
  bookmarks, topsites, history,
  rss, crypto, quote,
].forEach(registerWidget);
