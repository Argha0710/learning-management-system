PS C:\projects\internD&D\learning-management-system\backend> npm run seed

> server@1.0.0 seed
> node seed.js

Connecting to MongoDB...
(node:21804) [MONGOOSE] Warning: Duplicate schema index on {"slug":1} found. This is often due to declaring an index using both "index: true" and "schema.index()". Please remove the duplicate index definition.
(Use `node --trace-warnings ...` to show where the warning was created)
Connected to MongoDB.
Clearing all collections...
Collections cleared.
Seeding users...
Seeding courses...
Seeding modules and lessons...
Failed to seed database: Error: Lesson validation failed: module: Path `module` is required.
    at ValidationError.inspect (C:\projects\internD&D\learning-management-system\backend\node_modules\mongoose\lib\error\validation.js:52:26)
    at formatValue (node:internal/util/inspect:805:19)
    at inspect (node:internal/util/inspect:364:10)
    at formatWithOptionsInternal (node:internal/util/inspect:2279:40)
    at formatWithOptions (node:internal/util/inspect:2141:10)
    at console.value (node:internal/console/constructor:352:14)
    at console.warn (node:internal/console/constructor:385:61)
    at seedDatabase (file:///C:/projects/internD&D/learning-management-system/backend/seed.js:449:17)
    at process.processTicksAndRejections (node:internal/process/task_queues:95:5) {
  errors: {
    module: ValidatorError: Path `module` is required.
        at validate (C:\projects\internD&D\learning-management-system\backend\node_modules\mongoose\lib\schemaType.js:1440:13)
        at SchemaType.doValidate (C:\projects\internD&D\learning-management-system\backend\node_modules\mongoose\lib\schemaType.js:1424:7)
        at C:\projects\internD&D\learning-management-system\backend\node_modules\mongoose\lib\document.js:3140:18
        at process.processTicksAndRejections (node:internal/process/task_queues:77:11) {
      properties: [Object],
      kind: 'required',
      path: 'module',
      value: undefined,
      reason: undefined,
      [Symbol(mongoose#validatorError)]: true
    }
  },
  _message: 'Lesson validation failed'
}
Database connection closed.
PS C:\projects\internD&D\learning-management-system\backend> npm test

> server@1.0.0 test
> node --experimental-vm-modules node_modules/jest/bin/jest.js --forceExit --detectOpenHandles

(node:18100) ExperimentalWarning: VM Modules is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
 PASS  tests/integration/authFlow.test.js
 PASS  tests/integration/doubtFlow.test.js
 PASS  tests/auth.test.js
 PASS  tests/integration/enrollmentFlow.test.js
 PASS  tests/health.test.js

Test Suites: 5 passed, 5 total
Tests:       68 passed, 68 total
Snapshots:   0 total
Time:        3.155 s
Ran all test suites.
PS C:\projects\internD&D\learning-management-system\backend> npm run dev
Restarting 'src/index.js'
(node:13628) [MONGOOSE] Warning: Duplicate schema index on {"slug":1} found. This is often due to declaring an index using both "index: true" and "schema.index()". Please remove the duplicate index definition.
(Use `node --trace-warnings ...` to show where the warning was created)
[2026-07-16 23:40:28] info: Database connected successfully {"service":"aetherlms-api"}
SMTP Mailer is ready to send messages
[2026-07-16 23:40:30] info: Database indexes created/verified successfully {"service":"aetherlms-api"}
[2026-07-16 23:40:30] info: Server running on port 5000 [development] {"service":"aetherlms-api"}
in dev consule Download the React DevTools for a better development experience: https://reactjs.org/link/react-devtools
react-router-dom.js?v=b56ed7ac:4427 ⚠️ React Router Future Flag Warning: React Router will begin wrapping state updates in `React.startTransition` in v7. You can use the `v7_startTransition` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_starttransition.
warnOnce @ react-router-dom.js?v=b56ed7ac:4427
react-router-dom.js?v=b56ed7ac:4427 ⚠️ React Router Future Flag Warning: Relative route resolution within Splat routes is changing in v7. You can use the `v7_relativeSplatPath` future flag to opt-in early. For more information, see https://reactrouter.com/v6/upgrading/future#v7_relativesplatpath.
warnOnce @ react-router-dom.js?v=b56ed7ac:4427
(index):1 Unchecked runtime.lastError: Could not establish connection. Receiving end does not exist.
(index):1 Access to XMLHttpRequest at 'http://localhost:5000/courses?' from origin 'http://localhost:5173' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
:5000/courses?:1  Failed to load resource: net::ERR_FAILED
(index):1 Access to XMLHttpRequest at 'http://localhost:5000/courses?' from origin 'http://localhost:5173' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
:5000/courses?:1  Failed to load resource: net::ERR_FAILED