// Central widget registration — imported once by App.jsx.
import { registerWidget } from './WidgetRegistry';
import '../widgets/widgets-shared.css';

import todo from '../widgets/todo';
import notes from '../widgets/notes';
import pomodoro from '../widgets/pomodoro';
import countdown from '../widgets/countdown';
import calendar from '../widgets/calendar';

[todo, notes, pomodoro, countdown, calendar].forEach(registerWidget);
