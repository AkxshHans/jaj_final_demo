JHJ Canada website, ready for public hosting. Opens directly and does not mention the Dubai website.

Form: js/config.js. Until formEndpoint is filled in, the visitor's own email app opens with the message ready.
To send straight to both JHJ inboxes: install the jhj-forms plugin in WordPress, then set
  formEndpoint:  'https://www.jhjbuilders.com/wp-json/jhj/v1/inquiry'
  typesEndpoint: 'https://www.jhjbuilders.com/wp-json/jhj/v1/types'
Send one test inquiry and one test job application before launch.
