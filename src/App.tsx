import { useState, useEffect } from 'react'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

const protocols = [
  { name: 'UART', description: 'Serial communication', icon: '↔' },
  { name: 'I²C', description: 'Two-wire communication', icon: '⌁' },
  { name: 'SPI', description: 'High-speed serial interface', icon: '⇄' },
  { name: 'Bluetooth', description: 'Wireless communication', icon: '⌁' },
  { name: 'CAN Bus', description: 'Controller area network', icon: '⌘' },
]
const communicationData = [
  { time: '09:00', transmitted: 40, received: 38 },
  { time: '09:10', transmitted: 55, received: 52 },
  { time: '09:20', transmitted: 48, received: 46 },
  { time: '09:30', transmitted: 70, received: 67 },
  { time: '09:40', transmitted: 65, received: 63 },
  { time: '09:50', transmitted: 85, received: 80 },
  { time: '10:00', transmitted: 90, received: 87 },
]
const protocolUsageData = [
  { protocol: 'UART', experiments: 12 },
  { protocol: 'I²C', experiments: 8 },
  { protocol: 'SPI', experiments: 6 },
  { protocol: 'Bluetooth', experiments: 5 },
  { protocol: 'CAN Bus', experiments: 4 },
]

function App() {
  const [selectedProtocol, setSelectedProtocol] = useState(
    () => localStorage.getItem('selectedProtocol') || ''
  )
  console.log('Selected Protocol:', selectedProtocol)
  const [quizProtocol, setQuizProtocol] = useState('')
  const [quizResults, setQuizResults] = useState<
  Record<string, { score: number; attempts: number; passed: boolean }>
>(() => {
  return JSON.parse(localStorage.getItem('quizResults') || '{}')
})
  const [activePage, setActivePage] = useState(
  () => localStorage.getItem('activePage') || 'Dashboard'
)
const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [quizUnlocked, setQuizUnlocked] = useState(false)
  const [quizPassed, setQuizPassed] = useState(() => {
  const savedResults = JSON.parse(
    localStorage.getItem('quizResults') || '{}'
  )

  return Object.values(savedResults).some(
    (result: any) => result.passed === true
  )
})
  const [quizAttempts, setQuizAttempts] = useState(0)
  const [quizScore, setQuizScore] = useState(0)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([])
  const [quizSubmitted, setQuizSubmitted] = useState(false)
  const quizQuestionsByProtocol: Record<
  string,
  { question: string; options: string[]; answer: number }[]
> = {
  'I²C': [
  {
    question: 'Which communication protocol is used by the MPU6050?',
    options: ['UART', 'I²C', 'SPI', 'CAN'],
    answer: 1,
  },
  {
    question: 'Which two lines are used in I²C communication?',
    options: ['TX and RX', 'MOSI and MISO', 'SDA and SCL', 'CAN_H and CAN_L'],
    answer: 2,
  },
  {
    question: 'What is the function of the SDA line?',
    options: [
      'Transmit serial data',
      'Provide the clock signal',
      'Supply power',
      'Reset the sensor',
    ],
    answer: 0,
  },
  {
    question: 'What is the function of the SCL line?',
    options: [
      'Transmit serial data',
      'Provide the clock signal',
      'Select the device',
      'Supply ground',
    ],
    answer: 1,
  },
  {
    question: 'What measurements can the MPU6050 provide?',
    options: [
      'Temperature only',
      'Light intensity',
      'Acceleration and angular velocity',
      'Distance only',
    ],
    answer: 2,
  },
  {
    question: 'What identifies a device on an I²C bus?',
    options: ['Baud rate', 'Device address', 'Clock speed only', 'TX pin'],
    answer: 1,
  },
  {
    question: 'Which device acts as the I²C controller in our example?',
    options: ['Arduino Uno', 'MPU6050', 'PC monitor', 'Power supply'],
    answer: 0,
  },
  {
    question: 'What does an ACK signal indicate?',
    options: [
      'The device received an acknowledgment',
      'The sensor is powered off',
      'The clock has stopped',
      'The data is corrupted',
    ],
    answer: 0,
  },
  {
    question: 'What should you check if the sensor is not responding?',
    options: [
      'Only the dashboard color',
      'SDA, SCL, power, ground, and device address',
      'The computer wallpaper',
      'The keyboard connection',
    ],
    answer: 1,
  },
  {
    question: 'Why are pull-up resistors used on I²C lines?',
    options: [
      'To increase the sensor temperature',
      'To keep SDA and SCL at a HIGH level when idle',
      'To store sensor readings',
      'To replace the clock signal',
    ],
    answer: 1,
  },
  ],

  UART: [
    {
      question: 'What does UART stand for?',
      options: [
        'Universal Asynchronous Receiver-Transmitter',
        'Universal Automatic Routing Transfer',
        'Unified Asynchronous Radio Transmission',
        'Universal Analog Receiver Technology',
      ],
      answer: 0,
    },
    {
      question: 'Which two lines are used in UART communication?',
      options: ['SDA and SCL', 'TX and RX', 'MOSI and MISO', 'CAN_H and CAN_L'],
      answer: 1,
    },
    {
      question: 'What is the function of the TX pin?',
      options: ['Receive data', 'Transmit data', 'Provide power', 'Generate clock'],
      answer: 1,
    },
    {
      question: 'What is the function of the RX pin?',
      options: ['Receive data', 'Transmit data', 'Select a device', 'Provide ground'],
      answer: 0,
    },
    {
      question: 'What does baud rate describe?',
      options: [
        'The number of bits transmitted per second',
        'The sensor temperature',
        'The number of connected devices',
        'The supply voltage',
      ],
      answer: 0,
    },
    {
      question: 'Is UART communication synchronous or asynchronous?',
      options: ['Synchronous', 'Asynchronous', 'Both always', 'Neither'],
      answer: 1,
    },
    {
      question: 'What does a start bit indicate?',
      options: [
        'The end of a message',
        'The beginning of a data frame',
        'A hardware failure',
        'A change in voltage supply',
      ],
      answer: 1,
    },
    {
      question: 'What is the purpose of a stop bit?',
      options: [
        'To mark the end of a data frame',
        'To select a slave device',
        'To generate the clock',
        'To encrypt the data',
      ],
      answer: 0,
    },
    {
      question: 'Which connection is normally used between two UART devices?',
      options: [
        'TX to TX and RX to RX',
        'TX to RX and RX to TX',
        'SDA to SCL',
        'MOSI to MISO only',
      ],
      answer: 1,
    },
    {
      question: 'What can happen if two UART devices use different baud rates?',
      options: [
        'Communication may produce incorrect data',
        'The devices automatically synchronize',
        'The voltage always increases',
        'The RX pin becomes a clock pin',
      ],
      answer: 0,
    },
  ],
    SPI: [
    {
      question: 'What does SPI stand for?',
      options: [
        'Serial Peripheral Interface',
        'Synchronous Protocol Integration',
        'Serial Processing Input',
        'System Peripheral Internet',
      ],
      answer: 0,
    },
    {
      question: 'Which signal carries data from the controller to a peripheral?',
      options: ['MISO', 'MOSI', 'SCLK', 'CS'],
      answer: 1,
    },
    {
      question: 'What does MISO stand for?',
      options: [
        'Master In Serial Output',
        'Master Input Slave Output',
        'Master In Slave Out',
        'Multiple Input Serial Output',
      ],
      answer: 2,
    },
    {
      question: 'What is the function of SCLK?',
      options: [
        'Transmit data',
        'Provide the clock signal',
        'Select the peripheral',
        'Supply power',
      ],
      answer: 1,
    },
    {
      question: 'What is the purpose of the Chip Select (CS) signal?',
      options: [
        'Select a peripheral device',
        'Generate sensor readings',
        'Set the baud rate',
        'Provide ground',
      ],
      answer: 0,
    },
    {
      question: 'Is SPI synchronous or asynchronous?',
      options: ['Asynchronous', 'Synchronous', 'Both always', 'Neither'],
      answer: 1,
    },
    {
      question: 'How does SPI typically send and receive data?',
      options: [
        'Only one direction at a time',
        'Simultaneously in both directions',
        'Through a single shared data line',
        'Without a clock signal',
      ],
      answer: 1,
    },
    {
      question: 'Which signal carries data from a peripheral to the controller?',
      options: ['MOSI', 'MISO', 'SCLK', 'CS'],
      answer: 1,
    },
    {
      question: 'How are multiple SPI peripherals commonly selected?',
      options: [
        'Using separate chip-select signals',
        'Using I²C addresses',
        'Using different baud rates',
        'Using one shared RX pin',
      ],
      answer: 0,
    },
    {
      question: 'What may happen if the SPI clock settings are incompatible?',
      options: [
        'Data may be transferred incorrectly',
        'The devices automatically change protocol',
        'The chip select becomes a data line',
        'The power supply turns off',
      ],
      answer: 0,
    },
  ],
    Bluetooth: [
    {
      question: 'What type of communication does the HC-05 module support?',
      options: [
        'Bluetooth wireless serial communication',
        'Wired I²C communication',
        'CAN bus communication',
        'Ethernet communication',
      ],
      answer: 0,
    },
    {
      question: 'Which Bluetooth version does the HC-05 commonly use?',
      options: ['Bluetooth Low Energy', 'Bluetooth Classic', 'Wi-Fi 6', 'Zigbee'],
      answer: 1,
    },
    {
      question: 'What is the main purpose of pairing?',
      options: [
        'To establish a connection between Bluetooth devices',
        'To increase the supply voltage',
        'To generate a clock signal',
        'To erase stored data',
      ],
      answer: 0,
    },
    {
      question: 'Which interface does the HC-05 commonly use to communicate with an Arduino?',
      options: ['I²C', 'SPI', 'UART', 'CAN'],
      answer: 2,
    },
    {
      question: 'What do TX and RX represent?',
      options: [
        'Transmit and Receive',
        'Temperature and Reset',
        'Transfer and Repeat',
        'Transmit and Reset',
      ],
      answer: 0,
    },
    {
      question: 'What should be checked if the HC-05 cannot communicate with the Arduino?',
      options: [
        'TX/RX wiring, power, and baud rate',
        'Only the screen brightness',
        'The computer wallpaper',
        'The keyboard layout',
      ],
      answer: 0,
    },
    {
      question: 'What is the role of the HC-05 in a typical experiment?',
      options: [
        'Wireless serial data exchange',
        'Measuring acceleration',
        'Generating analog voltage',
        'Replacing the Arduino processor',
      ],
      answer: 0,
    },
    {
      question: 'What does a Bluetooth device name help with?',
      options: [
        'Identifying the device during discovery',
        'Setting the sensor temperature',
        'Selecting an SPI clock mode',
        'Measuring signal voltage',
      ],
      answer: 0,
    },
    {
      question: 'What can an incorrect UART baud rate cause?',
      options: [
        'Unreliable or unreadable serial data',
        'Automatic device pairing',
        'A stronger Bluetooth signal',
        'A different Bluetooth version',
      ],
      answer: 0,
    },
    {
      question: 'Which statement about HC-05 is correct?',
      options: [
        'It is commonly used as a Bluetooth-to-serial module',
        'It is an I²C sensor',
        'It is a CAN bus controller',
        'It is a USB storage device',
      ],
      answer: 0,
    },
  ],
    'CAN Bus': [
    {
      question: 'What does CAN stand for?',
      options: [
        'Controller Area Network',
        'Computer Access Network',
        'Central Analog Node',
        'Communication Address Number',
      ],
      answer: 0,
    },
    {
      question: 'What is CAN commonly used for?',
      options: [
        'Communication between electronic control units',
        'Wireless internet access',
        'Measuring temperature only',
        'Displaying images',
      ],
      answer: 0,
    },
    {
      question: 'Which two wires form a standard CAN bus?',
      options: [
        'TX and RX',
        'SDA and SCL',
        'CAN_H and CAN_L',
        'MOSI and MISO',
      ],
      answer: 2,
    },
    {
      question: 'What is a CAN frame?',
      options: [
        'A structured unit of transmitted data',
        'A physical circuit board',
        'A power supply connection',
        'A Bluetooth pairing code',
      ],
      answer: 0,
    },
    {
      question: 'What is the purpose of CAN bus arbitration?',
      options: [
        'To decide which message gets bus access',
        'To increase the supply voltage',
        'To pair wireless devices',
        'To generate sensor readings',
      ],
      answer: 0,
    },
    {
      question: 'In CAN arbitration, which identifier has higher priority?',
      options: [
        'The numerically larger identifier',
        'The numerically smaller identifier',
        'The longest message',
        'The newest message',
      ],
      answer: 1,
    },
    {
      question: 'What is the purpose of a CAN transceiver?',
      options: [
        'To interface the controller with the physical bus',
        'To store experiment results',
        'To measure acceleration',
        'To generate a Bluetooth connection',
      ],
      answer: 0,
    },
    {
      question: 'Why are termination resistors used in a CAN bus?',
      options: [
        'To reduce signal reflections',
        'To increase the data payload',
        'To assign device addresses',
        'To replace the transceiver',
      ],
      answer: 0,
    },
    {
      question: 'Which component can provide CAN controller functionality when used with an Arduino?',
      options: ['MPU6050', 'MCP2515', 'HC-05', 'LCD'],
      answer: 1,
    },
    {
      question: 'What can cause communication errors on a CAN bus?',
      options: [
        'Incorrect wiring or termination',
        'A high screen brightness',
        'An incorrect keyboard layout',
        'A missing web browser tab',
      ],
      answer: 0,
    },
  ],
  }

const quizQuestions = quizQuestionsByProtocol[quizProtocol] || []
console.log('Quiz Protocol:', quizProtocol)
console.log('Available Questions:', quizQuestions.length)

  const [simulationStage, setSimulationStage] = useState(
  () => localStorage.getItem('simulationStage') || 'Preparation'
)
  const [demoSimulationStatus, setDemoSimulationStatus] = useState('Not Started')
  const completeDemoRun = () => {
  const protocol = selectedProtocol || localStorage.getItem('selectedProtocol') || ''

  const newResult = {
    protocol: protocol,
    date: new Date().toLocaleString(),
    status: 'SIMULATION',
  }

  setExperimentResults((previousResults) => [
    ...previousResults,
    newResult,
  ])

  setDemoSimulationStatus('Not Started')
}

  const [showExperimentDetails, setShowExperimentDetails] = useState(false)
  const [checkedItems, setCheckedItems] = useState<boolean[]>(() => {
  const protocol = localStorage.getItem('selectedProtocol') || 'UART'

  return JSON.parse(
    localStorage.getItem(`checkedItems_${protocol}`) ||
    '[false, false, false, false]'
  )
})

  useEffect(() => {
    localStorage.setItem('selectedProtocol', selectedProtocol)
  }, [selectedProtocol])

  useEffect(() => {
  localStorage.setItem('simulationStage', simulationStage)
}, [simulationStage])

useEffect(() => {
  const protocol = selectedProtocol || localStorage.getItem('selectedProtocol') || 'UART'

  localStorage.setItem(
    `checkedItems_${protocol}`,
    JSON.stringify(checkedItems)
  )
}, [checkedItems, selectedProtocol])
useEffect(() => {
  localStorage.setItem(
    'quizResults',
    JSON.stringify(quizResults)
  )
}, [quizResults])
useEffect(() => {
  localStorage.setItem('activePage', activePage)
}, [activePage])


  const [baudRate, setBaudRate] = useState(
    () => JSON.parse(
      localStorage.getItem('uartConfiguration') ||
      '{"baudRate":"9600","dataBits":"8","parity":"None","stopBits":"1"}'
    ).baudRate
  )

const [dataBits, setDataBits] = useState(
  () => JSON.parse(localStorage.getItem('uartConfiguration') || '{"baudRate":"9600","dataBits":"8","parity":"None","stopBits":"1"}').dataBits
)

const [parity, setParity] = useState(
  () => JSON.parse(localStorage.getItem('uartConfiguration') || '{"baudRate":"9600","dataBits":"8","parity":"None","stopBits":"1"}').parity
)

const [stopBits, setStopBits] = useState(
  () => JSON.parse(localStorage.getItem('uartConfiguration') || '{"baudRate":"9600","dataBits":"8","parity":"None","stopBits":"1"}').stopBits
)
const [experimentResults, setExperimentResults] = useState<any[]>(() => {
  return JSON.parse(localStorage.getItem('experimentResults') || '[]')
})
useEffect(() => {
  localStorage.setItem(
    'experimentResults',
    JSON.stringify(experimentResults)
  )
}, [experimentResults])

const clearHistory = () => {
  setExperimentResults([])
  localStorage.removeItem('experimentResults')
}

const [protocolFilter, setProtocolFilter] = useState('All')
const [statusFilter, setStatusFilter] = useState('All')
const resultSummaryData = [
  {
    status: 'PASS',
    count: experimentResults.filter((result) => result.status === 'PASS').length,
  },
  {
    status: 'FAIL',
    count: experimentResults.filter((result) => result.status === 'FAIL').length,
  },
  {
    status: 'FAULT',
    count: experimentResults.filter((result) => result.status === 'FAULT').length,
  },
]
  useEffect(() => {
    localStorage.setItem('experimentResults', JSON.stringify(experimentResults))
  }, [experimentResults])
  const filteredResults = experimentResults.filter((result) => {
  const matchesProtocol =
    protocolFilter === 'All' || result.protocol === protocolFilter

  const matchesStatus =
    statusFilter === 'All' || result.status === statusFilter

  return matchesProtocol && matchesStatus
})
  const isUART = selectedProtocol === 'UART'
  const completedItems = checkedItems.filter(Boolean).length
const progressPercentage = (completedItems / checkedItems.length) * 100

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">

      {/* SIDEBAR */}
     <aside className={`fixed left-0 top-0 z-50 h-screen w-64 flex-col bg-slate-950 px-5 py-7 text-white ${
  mobileMenuOpen ? 'flex' : 'hidden'
} md:flex`}>
  <button
  onClick={() => setMobileMenuOpen(false)}
  className="mb-4 self-end text-2xl text-white md:hidden"
>
  ✕
</button>
        <div className="mb-12 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-2xl font-bold">
            V
          </div>
          <div>
            <h1 className="text-lg font-bold">Virtual Training Kit</h1>
            <p className="text-xs text-slate-400">PC Interfacing Lab</p>
          </div>
        </div>

        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Workspace
        </p>

        <nav className="space-y-2">
          <button
            onClick={() => {
  setActivePage('Dashboard')
  setSelectedProtocol('')
}}
            className={`w-full rounded-xl px-4 py-3 text-left text-sm ${
              activePage === 'Dashboard'
                ? 'bg-blue-600 font-semibold text-white'
                : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            ▦ &nbsp; Dashboard
          </button>

          <button
  onClick={() => {
    setActivePage('Experiments')
    setSelectedProtocol('')
  }}
  className={`w-full rounded-xl px-4 py-3 text-left text-sm ${
    activePage === 'Experiments'
      ? 'bg-blue-600 font-semibold text-white'
      : 'text-slate-400 hover:bg-slate-800'
  }`}
>
  ⌘ &nbsp; Experiments
</button>

         <button
  onClick={() => {
    setActivePage('Protocols')
    setShowExperimentDetails(false)
  }}
  className={`w-full rounded-xl px-4 py-3 text-left text-sm ${
    activePage === 'Protocols'
      ? 'bg-blue-600 font-semibold text-white'
      : 'text-slate-400 hover:bg-slate-800'
  }`}
>
  ⇄ &nbsp; Protocols
</button>
      <button
  onClick={() => {
    setActivePage('Simulation')
    setShowExperimentDetails(false)
  }}
  className={`w-full rounded-xl px-4 py-3 text-left text-sm ${
    activePage === 'Simulation'
      ? 'bg-blue-600 font-semibold text-white'
      : 'text-slate-400 hover:bg-slate-800'
  }`}
>
  ▣ &nbsp; Simulation
</button>   

  <button
  disabled={!quizUnlocked}
  onClick={() => {
    const protocol =
      selectedProtocol || localStorage.getItem('selectedProtocol') || ''

    setQuizProtocol(protocol)
    setCurrentQuestion(0)
    setSelectedAnswers([])
    setQuizSubmitted(false)
    setActivePage('Readiness Quiz')
  }}
  className={`w-full rounded-xl px-4 py-3 text-left text-sm ${
    activePage === 'Readiness Quiz'
      ? 'bg-blue-600 font-semibold text-white'
      : quizUnlocked
      ? 'text-slate-400 hover:bg-slate-800'
      : 'cursor-not-allowed text-slate-600'
  }`}
>
  ✓ &nbsp; Readiness Quiz
  {!quizUnlocked && (
    <span className="ml-2 text-xs">(Locked)</span>
  )}
</button>
  {/* HARDWARE MODE BUTTON */}
<button
  disabled={!selectedProtocol || !quizResults[selectedProtocol]?.passed}
  onClick={() => {
    setActivePage('Hardware')
    setShowExperimentDetails(false)
  }}
  className={`w-full rounded-xl px-4 py-3 text-left text-sm ${
    activePage === 'Hardware'
      ? 'bg-blue-600 font-semibold text-white'
      : selectedProtocol && quizResults[selectedProtocol]?.passed
      ? 'text-slate-400 hover:bg-slate-800'
      : 'cursor-not-allowed text-slate-600'
  }`}
>
  ⚙ &nbsp; Hardware Mode
  {(!selectedProtocol || !quizResults[selectedProtocol]?.passed) && (
    <span className="ml-2 text-xs">(Locked)</span>
  )}
</button>

{/* RESULTS BUTTON */}
<button
  onClick={() => {
    setActivePage('Results')
    setShowExperimentDetails(false)
  }}
  className={`w-full rounded-xl px-4 py-3 text-left text-sm ${
    activePage === 'Results'
      ? 'bg-blue-600 font-semibold text-white'
      : 'text-slate-400 hover:bg-slate-800'
  }`}
>
  ▤ &nbsp; Results
</button>
        </nav>

        <div className="mt-auto rounded-xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-sm font-semibold">Training Environment</p>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            Configure and explore communication experiments.
          </p>
          <p className="mt-4 text-xs text-emerald-400">
            ● Interface ready
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="min-h-screen md:ml-64 w-full">

        {/* HEADER */}
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-8 sm:py-5">
          <button
  onClick={() => setMobileMenuOpen(true)}
  className="w-fit rounded-lg bg-slate-900 px-4 py-2 text-white md:hidden"
>
  ☰ Menu
</button>
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">
              Workspace / {selectedProtocol || 'Overview'}
            </p>
            <h2 className="mt-1 text-xl font-bold">
              {selectedProtocol ? `${selectedProtocol} Experiment` : 'Dashboard'}
            </h2>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2">
            <p className="text-xs font-semibold text-amber-800">
              Middleware: Not Connected
            </p>
          </div>
        </header>

        <div className="p-4 sm:p-8">

          {activePage === 'Results' ? (
  <>
    <h1 className="text-3xl font-bold text-slate-900">
      Experiment Results
    </h1>

    <p className="mt-2 text-slate-500">
      Review communication performance and experiment outcomes.
    </p>

    <div className="mt-8 grid grid-cols-3 gap-5">
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-sm text-slate-500">Total Experiments</p>
        <h2 className="mt-3 text-3xl font-bold text-slate-800">
  {experimentResults.length}
</h2>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-sm text-slate-500">Successful Runs</p>
        <h2 className="mt-3 text-3xl font-bold text-emerald-600">
  {experimentResults.filter((result) => result.status === 'PASS').length}
</h2>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-sm text-slate-500">Detected Errors</p>
        <h2 className="mt-3 text-3xl font-bold text-red-500">
  {experimentResults.filter((result) => result.status === 'FAIL' || result.status === 'FAULT').length}
</h2>
      </div>
    </div>

    <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-slate-900">
        Experiment History
      </h2>
      <div className="mt-5 flex flex-wrap gap-4">
  <div>
    <label className="mb-2 block text-sm font-medium text-slate-700">
      Protocol
    </label>
    <select
      value={protocolFilter}
      onChange={(e) => setProtocolFilter(e.target.value)}
      className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm"
    >
      <option value="All">All Protocols</option>
      <option value="UART">UART</option>
      <option value="I²C">I²C</option>
      <option value="SPI">SPI</option>
      <option value="Bluetooth">Bluetooth</option>
      <option value="CAN Bus">CAN Bus</option>
    </select>
  </div>

  <div>
    <label className="mb-2 block text-sm font-medium text-slate-700">
      Status
    </label>
    <select
      value={statusFilter}
      onChange={(e) => setStatusFilter(e.target.value)}
      className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm"
    >
      <option value="All">All Statuses</option>
      <option value="PASS">PASS</option>
      <option value="FAIL">FAIL</option>
      <option value="FAULT">FAULT</option>
      <option value="SIMULATION">SIMULATION</option>
    </select>
  </div>
</div>
      

{filteredResults.length === 0 ? (
  <div className="mt-6 rounded-xl bg-slate-50 p-10 text-center">
    <p className="text-3xl">▤</p>
    <h3 className="mt-3 font-semibold text-slate-700">
     No Matching Results
    </h3>
    <p className="mt-2 text-sm text-slate-500">
      No experiments match the selected filters.
    </p>
  </div>
) : (
  <div className="mt-6 overflow-x-auto">
    <table className="w-full text-left text-sm">
      <thead className="bg-slate-50 text-slate-600">
        <tr>
          <th className="p-3">Protocol</th>
          <th className="p-3">Date</th>
          <th className="p-3">Status</th>
        </tr>
      </thead>
      <tbody>
        {filteredResults.map((result, index) => (
          <tr key={index} className="border-b border-slate-100">
            <td className="p-3">{result.protocol}</td>
            <td className="p-3">{result.date}</td>
            <td className="p-3">
  <span
    className={`rounded-full px-3 py-1 text-xs font-semibold ${
      result.status === 'PASS'
        ? 'bg-emerald-100 text-emerald-700'
        : result.status === 'FAIL'
        ? 'bg-red-100 text-red-700'
        : result.status === 'FAULT'
        ? 'bg-orange-100 text-orange-700'
        : 'bg-blue-100 text-blue-700'
    }`}
  >
    {result.status}
  </span>
</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)}
      </div>

  {/* QUIZ PERFORMANCE */}
<div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
  <h2 className="text-xl font-bold text-slate-900">
    Readiness Quiz Performance
  </h2>
  <div className="mt-4 flex justify-end">
  <button
    onClick={() => {
      if (window.confirm('Are you sure you want to clear all simulation history?')) {
        clearHistory()
      }
    }}
    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
  >
    Clear History
  </button>
</div>


  <p className="mt-2 text-sm text-slate-500">
    Review your performance in each experiment readiness assessment.
  </p>

  <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {['UART', 'I²C', 'SPI', 'Bluetooth', 'CAN Bus'].map((protocol) => {
      const result = quizResults[protocol] || {
        score: 0,
        attempts: 0,
        passed: false,
      }

      return (
        <div
          key={protocol}
          className="rounded-xl border border-slate-200 bg-slate-50 p-5"
        >
          <h3 className="text-lg font-bold text-slate-800">
            {protocol}
          </h3>

          <p className="mt-4 text-sm text-slate-500">
            Latest Quiz Score
          </p>

          <p className="mt-1 text-3xl font-bold text-blue-600">
            {result.attempts > 0 ? `${result.score}/10` : '--'}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {result.attempts > 0 ? `${result.score * 10}%` : 'Not completed'}
          </p>

          <p className="mt-4 text-sm text-slate-500">
            Total Attempts: {result.attempts}
          </p>

          <div className="mt-4">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
              result.passed
                ? 'bg-emerald-100 text-emerald-700'
                : result.attempts === 0
                ? 'bg-slate-200 text-slate-600'
                : 'bg-red-100 text-red-600'
            }`}>
              {result.passed
                ? 'PASSED'
                : result.attempts === 0
                ? 'NOT STARTED'
                : 'NOT PASSED'}
            </span>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Hardware Eligibility: {result.passed ? 'Unlocked' : 'Locked'}
          </p>
        </div>
      )
    })}
  </div>
</div>
  </>
  ) : activePage === 'Protocols' ? (
  <>
    <div className="mb-8">
      <h1 className="text-3xl font-bold text-slate-900">
        Communication Protocols
      </h1>

      <p className="mt-2 text-slate-500">
        Explore the communication protocols used in PC interfacing
        and learn how electronic devices exchange data.
      </p>
    </div>

    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-bold text-slate-900">
        Protocol Learning Center
      </h2>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        Select a communication protocol to explore its operation,
        technical characteristics, hardware connections and
        real-world applications.
      </p>
    </div>
    <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

  {/* UART */}
  <button
    onClick={() => {
  setSelectedProtocol('UART')
  localStorage.setItem('selectedProtocol', 'UART')
}}
    className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-md"
  >
    <div className="flex items-center justify-between">
      <span className="rounded-lg bg-blue-100 px-3 py-2 text-sm font-bold text-blue-700">
        UART
      </span>
      <span className="text-2xl text-slate-400">→</span>
    </div>
    <h3 className="mt-5 text-lg font-bold text-slate-900">
      Universal Asynchronous Receiver/Transmitter
    </h3>
    <p className="mt-2 text-sm leading-6 text-slate-500">
      Learn how two devices exchange serial data using
      transmit and receive lines.
    </p>
    <p className="mt-4 text-xs font-semibold text-blue-600">
      Explore Protocol →
    </p>
  </button>

  {/* I2C */}
  <button
    onClick={() => setSelectedProtocol('I²C')}
    className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-md"
  >
    <div className="flex items-center justify-between">
      <span className="rounded-lg bg-purple-100 px-3 py-2 text-sm font-bold text-purple-700">
        I²C
      </span>
      <span className="text-2xl text-slate-400">→</span>
    </div>
    <h3 className="mt-5 text-lg font-bold text-slate-900">
      Inter-Integrated Circuit
    </h3>
    <p className="mt-2 text-sm leading-6 text-slate-500">
      Understand two-wire communication and how multiple
      devices share the same bus.
    </p>
    <p className="mt-4 text-xs font-semibold text-blue-600">
      Explore Protocol →
    </p>
  </button>

  {/* SPI */}
  <button
    onClick={() => setSelectedProtocol('SPI')}
    className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-md"
  >
    <div className="flex items-center justify-between">
      <span className="rounded-lg bg-emerald-100 px-3 py-2 text-sm font-bold text-emerald-700">
        SPI
      </span>
      <span className="text-2xl text-slate-400">→</span>
    </div>
    <h3 className="mt-5 text-lg font-bold text-slate-900">
      Serial Peripheral Interface
    </h3>
    <p className="mt-2 text-sm leading-6 text-slate-500">
      Discover synchronous communication using clock
      and separate data lines.
    </p>
    <p className="mt-4 text-xs font-semibold text-blue-600">
      Explore Protocol →
    </p>
  </button>

  {/* Bluetooth */}
  <button
    onClick={() => setSelectedProtocol('Bluetooth')}
    className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-md"
  >
    <div className="flex items-center justify-between">
      <span className="rounded-lg bg-indigo-100 px-3 py-2 text-sm font-bold text-indigo-700">
        Bluetooth
      </span>
      <span className="text-2xl text-slate-400">→</span>
    </div>
    <h3 className="mt-5 text-lg font-bold text-slate-900">
      Wireless Communication
    </h3>
    <p className="mt-2 text-sm leading-6 text-slate-500">
      Explore wireless data exchange between electronic
      devices using Bluetooth technology.
    </p>
    <p className="mt-4 text-xs font-semibold text-blue-600">
      Explore Protocol →
    </p>
  </button>

  {/* CAN */}
  <button
    onClick={() => setSelectedProtocol('CAN Bus')}
    className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-md"
  >
    <div className="flex items-center justify-between">
      <span className="rounded-lg bg-amber-100 px-3 py-2 text-sm font-bold text-amber-700">
        CAN
      </span>
      <span className="text-2xl text-slate-400">→</span>
    </div>
    <h3 className="mt-5 text-lg font-bold text-slate-900">
      Controller Area Network
    </h3>
    <p className="mt-2 text-sm leading-6 text-slate-500">
      Learn how multiple controllers communicate through
      a shared message-based network.
    </p>
    <p className="mt-4 text-xs font-semibold text-blue-600">
      Explore Protocol →
    </p>
  </button>

</div>
{selectedProtocol && (
  <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
          Protocol Learning Center
        </p>

        <h2 className="mt-2 text-2xl font-bold text-slate-900">
          {selectedProtocol === 'UART'
            ? 'UART Communication'
            : selectedProtocol === 'I²C'
            ? 'I²C Communication'
            : selectedProtocol === 'SPI'
            ? 'SPI Communication'
            : selectedProtocol === 'Bluetooth'
            ? 'Bluetooth Communication'
            : 'CAN Bus Communication'}
        </h2>
      </div>

      <button
        onClick={() => setShowExperimentDetails(false)}
        className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
      >
        ✕ Close
      </button>
    </div>

    {/* OVERVIEW */}
    <div className="mt-6 rounded-xl bg-blue-50 p-5">
      <h3 className="font-semibold text-blue-900">
        1. Protocol Overview
      </h3>

      <p className="mt-2 text-sm leading-7 text-slate-700">
        {selectedProtocol === 'UART'
          ? 'UART (Universal Asynchronous Receiver/Transmitter) is a serial communication protocol used to exchange data between two devices. It uses separate Transmit (TX) and Receive (RX) lines and does not require a shared clock signal.'
          : selectedProtocol === 'I²C'
          ? 'I²C (Inter-Integrated Circuit) is a synchronous serial communication protocol that allows multiple devices to communicate using only two shared signal lines: SDA and SCL.'
          : selectedProtocol === 'SPI'
          ? 'SPI (Serial Peripheral Interface) is a synchronous serial communication protocol commonly used for high-speed communication between a controller and peripheral devices.'
          : selectedProtocol === 'Bluetooth'
          ? 'Bluetooth is a wireless communication technology that allows electronic devices to exchange data over short distances without requiring a physical communication cable.'
          : 'CAN (Controller Area Network) is a robust, message-based communication protocol that allows multiple electronic control units to exchange information over a shared communication bus.'}
      </p>
    </div>

    {/* HOW IT WORKS */}
    <div className="mt-6">
      <h3 className="text-lg font-semibold text-slate-900">
        2. How Does It Work?
      </h3>

      <p className="mt-2 text-sm leading-7 text-slate-600">
        {selectedProtocol === 'UART'
          ? 'The transmitting device converts data into a serial bit stream and sends it through the TX line. The receiving device reads the bits through its RX line using an agreed baud rate. Communication commonly uses start bits, data bits, an optional parity bit and stop bits.'
          : selectedProtocol === 'I²C'
          ? 'The master initiates communication by generating a START condition and sending the target device address. The addressed device responds with an acknowledgment (ACK). Data is then transferred through SDA while SCL provides synchronization.'
          : selectedProtocol === 'SPI'
          ? 'The master generates the clock signal and selects a peripheral using its Chip Select (CS) line. Data is transferred through MOSI and MISO, allowing simultaneous transmission and reception.'
          : selectedProtocol === 'Bluetooth'
          ? 'Devices establish a wireless connection through discovery and pairing or other connection procedures, depending on the Bluetooth technology. Once connected, they exchange data using supported Bluetooth profiles or services.'
          : 'CAN nodes transmit messages over a shared bus. Each message contains an identifier that determines its priority. When multiple nodes transmit simultaneously, arbitration allows the highest-priority message to proceed without corrupting the message.'}
      </p>
    </div>

    {/* CONNECTIONS */}
    <div className="mt-6 rounded-xl border border-slate-200 p-5">
      <h3 className="text-lg font-semibold text-slate-900">
        3. Communication Signals and Connections
      </h3>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">

        {(selectedProtocol === 'UART'
          ? [
              ['TX', 'Transmitted data line'],
              ['RX', 'Received data line'],
              ['GND', 'Common ground reference'],
              ['Baud Rate', 'Communication speed']
            ]
          : selectedProtocol === 'I²C'
          ? [
              ['SDA', 'Serial Data Line'],
              ['SCL', 'Serial Clock Line'],
              ['Pull-up Resistors', 'Keep bus lines at logic HIGH'],
              ['Address', 'Identifies each device on the bus']
            ]
          : selectedProtocol === 'SPI'
          ? [
              ['MOSI', 'Master Out, Slave In'],
              ['MISO', 'Master In, Slave Out'],
              ['SCLK', 'Serial Clock'],
              ['CS / SS', 'Chip Select / Slave Select']
            ]
          : selectedProtocol === 'Bluetooth'
          ? [
              ['TX', 'Serial data transmission (HC-05)'],
              ['RX', 'Serial data reception (HC-05)'],
              ['VCC', 'Power supply'],
              ['GND', 'Ground connection']
            ]
          : [
              ['CAN_H', 'CAN High signal'],
              ['CAN_L', 'CAN Low signal'],
              ['CAN Transceiver', 'Connects controller to physical bus'],
              ['120 Ω Termination', 'Used at both ends of the bus']
            ]
        ).map(([name, description]) => (
          <div
            key={name}
            className="rounded-lg bg-slate-50 p-4"
          >
            <p className="font-mono text-sm font-bold text-blue-700">
              {name}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              {description}
            </p>
          </div>
        ))}

      </div>
    </div>

    {/* APPLICATIONS */}
    <div className="mt-6">
      <h3 className="text-lg font-semibold text-slate-900">
        4. Real-World Applications
      </h3>

      <ul className="mt-3 space-y-2 text-sm text-slate-600">
        {(selectedProtocol === 'UART'
          ? [
              'Communication between microcontrollers and computers.',
              'GPS receiver modules.',
              'Serial debugging and monitoring.',
              'Embedded system development.'
            ]
          : selectedProtocol === 'I²C'
          ? [
              'Connecting temperature and pressure sensors.',
              'Reading data from MPU6050 motion sensors.',
              'Communication with EEPROM memory.',
              'Connecting multiple peripherals to one controller.'
            ]
          : selectedProtocol === 'SPI'
          ? [
              'SD card communication.',
              'TFT and OLED displays.',
              'Flash memory devices.',
              'High-speed communication with peripheral devices.'
            ]
          : selectedProtocol === 'Bluetooth'
          ? [
              'Wireless communication between smartphones and embedded systems.',
              'Remote control of electronic devices.',
              'Wireless sensor data monitoring.',
              'Bluetooth-enabled home automation.'
            ]
          : [
              'Communication between automotive electronic control units (ECUs).',
              'Vehicle engine management systems.',
              'Automotive sensor networks.',
              'Industrial automation and control systems.'
            ]
        ).map((application, index) => (
          <li key={index} className="flex items-start gap-2">
            <span className="text-emerald-600">✓</span>
            {application}
          </li>
        ))}
      </ul>
    </div>

    {/* PROJECT EXAMPLE */}
    <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
      <h3 className="font-semibold text-emerald-900">
        5. Practical Example in Our Project
      </h3>

      <p className="mt-2 text-sm leading-7 text-emerald-800">
        {selectedProtocol === 'UART'
          ? 'Connect an Arduino Uno to the PC through a serial communication interface. Transmit characters from the dashboard and observe the received data and communication frames.'
          : selectedProtocol === 'I²C'
          ? 'Connect an MPU6050 sensor to the Arduino Uno using SDA and SCL. Read accelerometer and gyroscope measurements and monitor the exchanged data.'
          : selectedProtocol === 'SPI'
          ? 'Configure an SPI master and peripheral device in the experimental environment. Observe the MOSI, MISO and clock signals during data exchange.'
          : selectedProtocol === 'Bluetooth'
          ? 'Use an HC-05 Bluetooth module with the Arduino Uno to exchange data wirelessly and observe the transmitted and received information.'
          : 'Use an MCP2515 CAN controller with a TJA1050 transceiver to exchange CAN messages between nodes and examine message identifiers and data fields.'}
      </p>
    </div>

  </div>
)}
<div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
  <h2 className="text-xl font-bold text-slate-900">
    Protocol Comparison
  </h2>
  <p className="mt-2 text-sm text-slate-500">
    Compare the main characteristics of the communication protocols.
  </p>

  <div className="mt-5 overflow-x-auto">
    <table className="w-full min-w-[650px] text-left text-sm">
      <thead>
        <tr className="border-b border-slate-200 text-slate-500">
          <th className="px-4 py-3">Protocol</th>
          <th className="px-4 py-3">Communication</th>
          <th className="px-4 py-3">Wires</th>
          <th className="px-4 py-3">Main Feature</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        <tr>
          <td className="px-4 py-3 font-semibold">UART</td>
          <td className="px-4 py-3">Asynchronous</td>
          <td className="px-4 py-3">2</td>
          <td className="px-4 py-3">Simple serial communication</td>
        </tr>
        <tr>
          <td className="px-4 py-3 font-semibold">I²C</td>
          <td className="px-4 py-3">Synchronous</td>
          <td className="px-4 py-3">2</td>
          <td className="px-4 py-3">Multiple addressed devices</td>
        </tr>
        <tr>
          <td className="px-4 py-3 font-semibold">SPI</td>
          <td className="px-4 py-3">Synchronous</td>
          <td className="px-4 py-3">Usually 4</td>
          <td className="px-4 py-3">High-speed data transfer</td>
        </tr>
        <tr>
          <td className="px-4 py-3 font-semibold">Bluetooth</td>
          <td className="px-4 py-3">Wireless</td>
          <td className="px-4 py-3">No data wires</td>
          <td className="px-4 py-3">Short-range wireless connection</td>
        </tr>
        <tr>
          <td className="px-4 py-3 font-semibold">CAN Bus</td>
          <td className="px-4 py-3">Differential</td>
          <td className="px-4 py-3">2</td>
          <td className="px-4 py-3">Reliable multi-node communication</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
  </>

) : activePage === 'Readiness Quiz' ? (
  <>
    <div className="mb-8">
      <h1 className="text-3xl font-bold text-slate-900">
        Experiment Readiness Quiz
      </h1>
      <p className="mt-2 text-slate-500">
        Test your understanding of the {quizProtocol} experiment.
      </p>
    </div>

    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      {quizSubmitted ? (
        <div className="py-8 text-center">
          <div className="text-5xl">
            {quizPassed ? '🎉' : '📚'}
          </div>

          <h2 className="mt-5 text-2xl font-bold text-slate-900">
            {quizPassed ? 'Congratulations! You Passed!' : 'Quiz Not Passed'}
          </h2>

          <p className="mt-3 text-slate-500">
            {quizPassed
              ? 'You are now eligible to proceed to the physical hardware experiment.'
              : 'You need at least 8 correct answers out of 10. Review the experiment and try again.'}
          </p>

          <div className="mx-auto mt-6 max-w-xs rounded-xl bg-slate-50 p-5">
            <p className="text-sm text-slate-500">Your Score</p>
            <p className="mt-2 text-3xl font-bold text-blue-600">
              {quizScore} / 10
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {quizScore * 10}%
            </p>
          </div>

          <p className="mt-4 text-sm text-slate-500">
            Attempts: {quizAttempts}
          </p>

          {quizPassed ? (
            <button
              onClick={() => {
  setActivePage('Hardware')
  setShowExperimentDetails(false)
}}
              className="mt-6 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700"
            >
              Continue to Hardware →
            </button>
          ) : (
            <button
              onClick={() => {
                setCurrentQuestion(0)
                setSelectedAnswers([])
                setQuizSubmitted(false)
              }}
              className="mt-6 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Retake Quiz ↻
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Question {currentQuestion + 1} of {quizQuestions.length}
            </h2>
            <span className="text-sm text-blue-600">
              {Math.round(((currentQuestion + 1) / quizQuestions.length) * 100)}%
            </span>
          </div>

          <div className="mt-4 h-2 rounded-full bg-slate-100">
            <div
              className="h-2 rounded-full bg-blue-600"
              style={{
                width: `${((currentQuestion + 1) / quizQuestions.length) * 100}%`,
              }}
            />
          </div>

          <h3 className="mt-8 text-lg font-semibold text-slate-900">
           {quizQuestions[currentQuestion]?.question || 'No quiz questions available for this protocol.'}
          </h3>

          <div className="mt-5 space-y-3">
            {(quizQuestions[currentQuestion]?.options || []).map((option, index) => (
              <button
                key={index}
                onClick={() => {
                  const updatedAnswers = [...selectedAnswers]
                  updatedAnswers[currentQuestion] = index
                  setSelectedAnswers(updatedAnswers)
                }}
                className={`w-full rounded-xl border p-4 text-left text-sm transition ${
                  selectedAnswers[currentQuestion] === index
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50'
                }`}
              >
                <span className="mr-3 font-semibold">
                  {String.fromCharCode(65 + index)}.
                </span>
                {option}
              </button>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap justify-between gap-3">
            <button
              onClick={() =>
                setCurrentQuestion((previous) => Math.max(previous - 1, 0))
              }
              disabled={currentQuestion === 0}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            {currentQuestion < quizQuestions.length - 1 ? (
              <button
                onClick={() =>
                  setCurrentQuestion((previous) => previous + 1)
                }
                disabled={selectedAnswers[currentQuestion] === undefined}
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next Question →
              </button>
            ) : (
              <button
                onClick={() => {
                  const score = quizQuestions.reduce(
                    (total, question, index) =>
                      total + (selectedAnswers[index] === question.answer ? 1 : 0),
                    0
                  )

                  setQuizScore(score)
setQuizAttempts((previous) => previous + 1)
setQuizPassed(score >= 8)

setQuizResults((previous) => ({
  ...previous,
  [quizProtocol]: {
    score,
    attempts: (previous[quizProtocol]?.attempts || 0) + 1,
    passed: score >= 8,
  },
}))

setQuizSubmitted(true)
                }}
                disabled={selectedAnswers[currentQuestion] === undefined}
                className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Submit Quiz ✓
              </button>
            )}
          </div>
        </>
      )}
    </div>
  </>
) : activePage === 'Simulation' ? (

  <>
    <div className="mb-8">
  <div className="flex items-center justify-between">
    <div>
      <h1 className="text-3xl font-bold text-slate-900">
        Simulation Environment
      </h1>

      <p className="mt-2 text-slate-500">
        Configure, prepare and monitor your PC interfacing experiments.
      </p>
    </div>

    <span className="rounded-full bg-amber-100 px-4 py-2 text-xs font-semibold text-amber-700">
      Simulation Not Connected
    </span>
  </div>
</div>

  
    <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
  <div>
    <div className="flex items-center gap-3">
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
        1
      </span>

      <h2 className="text-lg font-semibold text-slate-900">
        Preparation Checklist
      </h2>
    </div>

    <p className="mt-2 text-sm text-slate-500">
      Complete these requirements before configuring your simulation.
    </p>
    <p className="mt-2 text-xs leading-5 text-slate-400">
  Check each item after completing it. These selections are manual
  confirmations and do not automatically verify Proteus or middleware
  connections.
</p>
  </div>

  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
    {completedItems === checkedItems.length ? 'Completed' : 'In Progress'}
  </span>
</div>
  


  <div className="mt-5">
  <div className="mb-2 flex items-center justify-between">
    <span className="text-sm font-medium text-slate-700">
      Preparation Progress
    </span>

    <span className="text-sm font-semibold text-blue-600">
  {completedItems} / {checkedItems.length} completed
  ({Math.round(progressPercentage)}%)
</span>
  </div>

  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
    <div
      className="h-full rounded-full bg-blue-600 transition-all duration-300"
      style={{ width: `${progressPercentage}%` }}
    />
  </div>
</div>
<div
  className={`mt-4 rounded-lg p-3 text-sm ${
    completedItems === checkedItems.length
      ? 'bg-emerald-50 text-emerald-700'
      : 'bg-amber-50 text-amber-700'
  }`}
>
  {completedItems === checkedItems.length
    ? '✓ All preparation steps completed. You are ready for the next stage.'
    : 'Complete all preparation steps before proceeding.'}
</div>

  <div className="mt-5 space-y-4">
    {[
      'Proteus VSM project is ready',
      'Virtual COM ports are configured',
      'Python middleware is running',
      'Communication connection is verified',
    ].map((item, index) => (
      <button
  key={index}
  onClick={() => {
    setCheckedItems((previous) =>
      previous.map((checked, i) =>
        i === index ? !checked : checked
      )
    )
  }}
  className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left transition ${
  checkedItems[index]
    ? 'border-emerald-100 bg-emerald-50'
    : 'border-slate-100 bg-white hover:bg-slate-50'
}`}
>
  <span
   className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${
  checkedItems[index]
    ? 'bg-emerald-600 text-white'
    : 'bg-slate-200 text-slate-600'
}`}
  >
    {checkedItems[index] ? '✓' : index + 1}
  </span>

  <p
    className={`text-sm ${
      checkedItems[index]
        ? 'text-slate-400 line-through'
        : 'text-slate-700'
    }`}
  >
    {item}
  </p>
</button>
    ))}
  </div>
  {completedItems === checkedItems.length && (
  <button
    onClick={() => setSimulationStage('Setup')}
    className="mt-6 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
  >
    Continue to Simulation Setup →
  </button>
)}

{simulationStage === 'Setup' && (
  <div className="mt-8 rounded-2xl border border-blue-200 bg-blue-50 p-6 shadow-sm">
    <div className="flex items-center gap-3">
  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
    2
  </span>

  <h3 className="text-lg font-semibold text-slate-900">
    Simulation Setup
  </h3>
</div>
<p className="mt-2 text-sm leading-6 text-slate-600">
  Configure the communication environment required to connect
  Proteus VSM with the training platform. The connection settings
  will become available after backend integration.
</p>

   
    <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
  <div className="flex items-center justify-between">
    <h4 className="font-semibold text-slate-900">
      Proteus Configuration
    </h4>

    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700">
      Not Connected
    </span>
  </div>

  <p className="mt-2 text-sm text-slate-500">
    Configure the virtual serial connection between Proteus VSM
    and the training platform.
  </p>

  <div className="mt-4 grid grid-cols-2 gap-4">
    <div>
      <label className="text-sm font-medium text-slate-700">
        Virtual COM Port
      </label>
    <select
  disabled
  className="mt-2 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-3 py-3 text-sm text-slate-500"
>
  <option>No virtual COM ports available</option>
</select>
    </div>

    <div>
      <label className="text-sm font-medium text-slate-700">
        Connection Type
      </label>
      <input
        disabled
        value="Virtual Serial (COM)"
        className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-500"
      />
    </div>
  </div>

  <p className="mt-4 text-xs text-slate-400">
    Port detection will be available after middleware integration.
  </p>
</div>
<div className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-2">
  <span className="text-lg">⚙</span>
  <h4 className="font-semibold text-slate-900">
    Middleware Connection
  </h4>
</div>

    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700">
      Not Connected
    </span>
  </div>

  <p className="mt-2 text-sm text-slate-500">
    The Python middleware manages communication between the
    dashboard and the Proteus simulation.
  </p>

  <div className="mt-4 rounded-lg bg-slate-50 p-4">
    <p className="text-sm text-slate-600">
      Middleware Service
    </p>
    <p className="mt-1 text-sm font-medium text-slate-800">
      Python WebSocket Server
    </p>

    <p className="mt-3 text-sm text-slate-600">
      Connection Address
    </p>
    <p className="mt-1 text-sm font-medium text-slate-800">
      Not configured
    </p>
  </div>

  <p className="mt-4 text-xs text-slate-400">
    Connection verification will be available after backend integration.
  </p>
</div>
<div className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
  <div className="flex items-center gap-3">
  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
    3
  </span>

  <h4 className="font-semibold text-slate-900">
    Simulation Controls
  </h4>
</div>
  <div className="mt-4">
  <label className="mb-2 block text-sm font-medium text-slate-700">
    Select Protocol
  </label>

  
  <select
  value={selectedProtocol}
  onChange={(e) => {
  const protocol = e.target.value

  console.log('Dropdown selected:', protocol)

  setSelectedProtocol(protocol)

  const savedChecklist = localStorage.getItem(`checkedItems_${protocol}`)

  setCheckedItems(
    savedChecklist
      ? JSON.parse(savedChecklist)
      : [false, false, false, false]
  )
}}
  disabled={demoSimulationStatus === 'Running'}
  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm"
>
  <option value="" disabled>Select a protocol</option>
  <option value="UART">UART</option>
  <option value="I²C">I²C</option>
  <option value="SPI">SPI</option>
  <option value="Bluetooth">Bluetooth</option>
  <option value="CAN Bus">CAN Bus</option>
</select>
</div>

  <div className="mt-4 flex items-center gap-3">
    <span
  className={`h-3 w-3 rounded-full ${
    demoSimulationStatus === 'Running'
      ? 'bg-emerald-500'
      : demoSimulationStatus === 'Stopped'
      ? 'bg-red-500'
      : 'bg-slate-400'
  }`}
></span>
    <p className="text-sm font-medium text-slate-600">
      {demoSimulationStatus === 'Not Started'
  ? 'Simulation not started'
  : demoSimulationStatus === 'Running'
  ? 'Simulation running'
  : 'Simulation stopped'}
    </p>
  </div>

  <p className="mt-3 text-sm leading-6 text-slate-500">
  Use the simulation controls to preview the simulation workflow.
  These actions do not start or control a real Proteus simulation.
</p>

  <div className="mt-5 flex gap-3">
    <button
  onClick={() => {
  console.log('Selected protocol:', selectedProtocol)

  if (!selectedProtocol) {
    alert('Please select an experiment first.')
    return
  }

  setDemoSimulationStatus('Running')
}}
  disabled={demoSimulationStatus === 'Running'}
  className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
>
  {demoSimulationStatus === 'Running' ? 'Simulation Running...' : 'Start Simulation'}
</button>

    <button
  onClick={() => setDemoSimulationStatus('Stopped')}
  disabled={demoSimulationStatus !== 'Running'}
  className="rounded-lg border border-red-200 px-6 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400"
>
  Stop Simulation
</button>
{demoSimulationStatus === 'Stopped' && (
  <button
  onClick={() => {
  const protocol = selectedProtocol || localStorage.getItem('selectedProtocol') || ''

  if (!protocol) {
    alert('Please select an experiment first.')
    return
  }

console.log('Protocol sent to quiz:', protocol)

setQuizProtocol(protocol)
  setActivePage('Readiness Quiz')
  completeDemoRun()
  setQuizUnlocked(true)
  setCurrentQuestion(0)
  setSelectedAnswers([])
  setQuizSubmitted(false)
  setQuizPassed(false)
  setQuizScore(0)
  setQuizAttempts(0)
}}
  className="rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
>
  ✓ Complete Simulation
</button>
)}
  </div>

  <p className="mt-3 rounded-lg bg-blue-50 p-3 text-xs leading-5 text-blue-700">
  Simulation Mode: These controls simulate the user interface workflow only.
  Real simulation execution will be available after Proteus and backend
  integration.
</p>
</div>
<div className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
  <div className="flex items-center justify-between">
  <div className="flex items-center gap-3">
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
      4
    </span>

    <h4 className="font-semibold text-slate-900">
      Simulation Output Monitor
    </h4>
  </div>

  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
SIMULATION DATA
</span>
</div>

  <p className="mt-2 text-sm text-slate-500">
    Monitor transmitted and received communication data.
  </p>

  <div className="mt-5">
  <h5 className="mb-3 text-sm font-semibold text-slate-800">
    Data Transmission Preview
  </h5>

  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
    <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
  Transmitted Data (TX)
</p>
      <p className="mt-3 font-mono text-xl font-bold text-slate-800">
        0x41 0x42
      </p>
      <p className="mt-2 text-xs text-slate-500">
        Sample data only
      </p>
    </div>

    <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
  Received Data (RX)
</p>
      <p className="mt-3 font-mono text-xl font-bold text-slate-800">
        0x41 0x42
      </p>
      <p className="mt-2 text-xs text-slate-500">
        Sample data only
      </p>
    </div>
  </div>
 </div>
  <div className="mt-5">
    <div className="flex items-center justify-between">
  <h5 className="text-sm font-semibold text-slate-800">
    Communication Log
  </h5>

  <span className="flex items-center gap-2 text-xs font-medium text-amber-600">
    <span className="h-2 w-2 rounded-full bg-amber-400"></span>
    Simulation Mode
  </span>
</div>

    <div className="mt-3 rounded-lg bg-slate-900 p-4 font-mono text-xs leading-7 text-slate-300">
      <p>[SIMULATION] Simulation monitor initialized</p>
      <p>[SIMULATION] TX: 0x41 0x42</p>
      <p>[SIMULATION] RX: 0x41 0x42</p>
      <p className="text-amber-300">
        [SIMULATION] Waiting for actual middleware connection...
      </p>
    </div>
  </div>
</div>

   <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
  <span className="text-lg">⚠</span>

  <div>
    <p className="text-sm font-semibold text-amber-800">
      Real Simulation Unavailable
    </p>

    <p className="mt-1 text-sm leading-6 text-amber-700">
      Proteus and Python middleware are not connected yet.
      The current output is simulated preview data only.
    </p>
  </div>
</div> 
  </div>
)}
</div>
  </>
) : activePage === 'Experiments' && !showExperimentDetails ? (
  <>
    {/* EXPERIMENTS PAGE */}
    <section className="mb-8">
      <h3 className="text-2xl font-bold">Available Experiments</h3>
      <p className="mt-2 text-sm text-slate-500">
        Explore the available PC interfacing experiments and select one to begin.
      </p>
    </section>
    <section className="mb-6 rounded-2xl border border-blue-100 bg-blue-50 p-6">
  <h4 className="text-lg font-bold text-slate-900">
    Learning Outcomes
  </h4>

  <p className="mt-2 text-sm text-slate-600">
    After completing this experiment, students should be able to:
  </p>

  <ul className="mt-4 space-y-3 text-sm text-slate-700">
    <li>✓ Understand the basic principles of {selectedProtocol} communication.</li>
    <li>✓ Identify the signals and parameters used by the protocol.</li>
    <li>✓ Configure communication between a PC and an embedded device.</li>
    <li>✓ Analyze transmitted and received data.</li>
    <li>✓ Identify possible communication errors.</li>
  </ul>
</section>

    <div className="grid grid-cols-2 gap-6">
      {[
        {
  name: 'UART Communication',
  protocol: 'UART',
  description: 'Configure serial communication and explore data transmission and reception.',
  icon: '↔',
  difficulty: 'Beginner',
  duration: '20 min',
},
        
        {
          name: 'I²C Communication',
          protocol: 'I²C',
          description: 'Explore two-wire communication between master and slave devices.',
          icon: '⌁',
difficulty: 'Intermediate',
duration: '25 min',
        },
        {
          name: 'SPI Communication',
          protocol: 'SPI',
          description: 'Explore synchronous serial data exchange between devices.',
          icon: '⇄',       
difficulty: 'Intermediate',
duration: '30 min',
        },
        {
          name: 'Bluetooth Communication',
          protocol: 'Bluetooth',
          description: 'Explore wireless serial communication between devices.',
          icon: '⌁',
difficulty: 'Beginner',
duration: '20 min',
        },
        {
          name: 'CAN Bus Communication',
          protocol: 'CAN Bus',
          description: 'Explore communication over a Controller Area Network.',
          icon: '⌘',
difficulty: 'Advanced',
duration: '35 min',
        },
      ].map((experiment) => (
        <button
          key={experiment.protocol}
          onClick={() => {
  setSelectedProtocol(experiment.protocol)
  setShowExperimentDetails(true)
}}
          className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-blue-400 hover:shadow-md"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl font-bold text-blue-700">
            {experiment.icon}
          </div>

          <h4 className="mt-5 text-lg font-bold">
            {experiment.name}
          </h4>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {experiment.description}
          </p>
          <div className="mt-4 flex items-center gap-3">
  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
    {experiment.difficulty}
  </span>

  <span className="text-xs text-slate-500">
    ⏱ {experiment.duration}
  </span>
</div>

          <p className="mt-6 text-sm font-semibold text-blue-600">
            Open Experiment →
          </p>
        </button>
      ))}
    </div>
    </>
) : showExperimentDetails ? (
  <>
    <button
      onClick={() => {
        setShowExperimentDetails(false)
        setSelectedProtocol('')
      }}
      className="mb-6 text-sm font-semibold text-blue-600 hover:text-blue-800"
    >
      ← Back to Experiments
    </button>

    <section className="mb-8">
      <h3 className="text-2xl font-bold">
        {selectedProtocol} Experiment
      </h3>
      <p className="mt-2 text-sm text-slate-500">
        Learn about the experiment before configuring its communication settings.
      </p>
    </section>
    <div className="mb-6 flex flex-wrap gap-3">
  <div className="rounded-xl border border-slate-200 bg-white px-5 py-3">
    <p className="text-xs text-slate-500">Selected Protocol</p>
    <p className="mt-1 font-semibold text-blue-700">
      {selectedProtocol}
    </p>
  </div>

  <div className="rounded-xl border border-slate-200 bg-white px-5 py-3">
    <p className="text-xs text-slate-500">Learning Level</p>
    <p className="mt-1 font-semibold text-slate-800">
      {selectedProtocol === 'UART' || selectedProtocol === 'Bluetooth'
        ? 'Beginner'
        : selectedProtocol === 'CAN Bus'
        ? 'Advanced'
        : 'Intermediate'}
    </p>
  </div>
</div>

    <div className="grid grid-cols-2 gap-6">
      <div className="rounded-2xl bg-white p-7 shadow-sm">
        <h4 className="text-lg font-bold">Experiment Objective</h4>
        <p className="mt-3 text-sm leading-6 text-slate-500">
          Understand how {selectedProtocol} communication works and explore
          data exchange between a PC and an embedded device.
        </p>

        <h4 className="mt-7 text-lg font-bold">Required Components</h4>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-500">
          <li>PC or laptop</li>
          <li>Embedded development board</li>
          <li>Communication interface</li>
          <li>Connecting wires (for hardware experiments)</li>
        </ul>
      </div>

      <div className="rounded-2xl bg-white p-7 shadow-sm">
        <h4 className="text-lg font-bold">Experiment Instructions</h4>

<ol className="mt-3 list-decimal space-y-3 pl-5 text-sm leading-6 text-slate-500">
  {selectedProtocol === 'UART' ? (
    <>
      <li>Review the UART communication concept.</li>
      <li>Connect the transmitter (TX) and receiver (RX).</li>
      <li>Configure baud rate, data bits, parity, and stop bits.</li>
      <li>Transmit and receive data between the PC and embedded device.</li>
      <li>Compare the transmitted and received data.</li>
    </>
  ) : selectedProtocol === 'I²C' ? (
    <>
      <li>Review the I²C master and slave communication concept.</li>
      <li>Identify the SDA and SCL communication lines.</li>
      <li>Configure the communication address and clock speed.</li>
      <li>Perform a data write and read operation.</li>
      <li>Verify the received data.</li>
    </>
  ) : selectedProtocol === 'SPI' ? (
    <>
      <li>Review the SPI master and slave communication concept.</li>
      <li>Identify MOSI, MISO, SCLK, and chip select signals.</li>
      <li>Configure the clock polarity, phase, and speed.</li>
      <li>Transmit and receive data between devices.</li>
      <li>Verify the exchanged data.</li>
    </>
  ) : selectedProtocol === 'Bluetooth' ? (
    <>
      <li>Review wireless serial communication concepts.</li>
      <li>Configure the Bluetooth communication module.</li>
      <li>Establish communication between the PC and embedded device.</li>
      <li>Transmit and receive sample data.</li>
      <li>Verify the received information.</li>
    </>
  ) : (
    <>
      <li>Review the CAN Bus communication concept.</li>
      <li>Identify the CAN transmitter and receiver nodes.</li>
      <li>Configure the communication bit rate and message identifiers.</li>
      <li>Transmit CAN messages between nodes.</li>
      <li>Verify the received messages and communication status.</li>
    </>
  )}
</ol>
      </div>
    </div>

    <button
      onClick={() => {
  setShowExperimentDetails(false)
  setActivePage('Dashboard')
}}
      className="mt-7 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
    >
      Proceed to Configuration →
    </button>
    {/* HARDWARE MODE */}
<div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
  <div className="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h4 className="text-lg font-bold text-slate-900">
        Physical Hardware Mode
      </h4>

      <p className="mt-2 text-sm text-slate-500">
        Perform the experiment using a physical embedded development board.
      </p>
    </div>

    <span className={`rounded-full px-4 py-2 text-xs font-semibold ${
      quizPassed
        ? 'bg-emerald-100 text-emerald-700'
        : 'bg-amber-100 text-amber-700'
    }`}>
      {quizPassed ? 'UNLOCKED' : 'LOCKED'}
    </span>
  </div>

  <button
    disabled={!quizResults[selectedProtocol]?.passed}
    onClick={() => setActivePage('Hardware')}
    className="mt-5 rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
  >
    {quizResults[selectedProtocol]?.passed
  ? 'Start Hardware Experiment →'
  : 'Pass Readiness Quiz to Unlock'}
  </button>

  {!quizResults[selectedProtocol]?.passed && (
    <p className="mt-3 text-xs text-slate-500">
      You must achieve at least 80% in the readiness quiz to access hardware mode.
    </p>
  )}
</div>
  </>
) : activePage === 'Hardware' ? (
  <>
    {/* HARDWARE MODE PAGE */}
    <section className="mb-8">
      <h3 className="text-2xl font-bold text-slate-900">
        Physical Hardware Mode
      </h3>
      <p className="mt-2 text-sm text-slate-500">
        Perform your experiment using a physical embedded development board.
      </p>
    </section>

    <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
      <h4 className="text-lg font-bold text-slate-900">
        Hardware Connection
      </h4>

      <div className="mt-5 rounded-xl bg-amber-50 p-5">
        <p className="font-semibold text-amber-800">
          Hardware Status: Disconnected
        </p>
        <p className="mt-2 text-sm text-amber-700">
          No physical board is currently connected. Connect the Arduino hardware to begin the physical experiment.
        </p>
      </div>

      <h4 className="mt-7 font-bold text-slate-900">
        Selected Experiment
      </h4>
      <p className="mt-2 text-sm text-slate-600">
        {selectedProtocol || 'No experiment selected'}
        <p className="mt-3 text-sm text-slate-600">
  Quiz Score: {quizResults[selectedProtocol]?.score ?? 'Not completed'} 
</p>

<p className="mt-1 text-sm text-slate-600">
  Quiz Status: {quizResults[selectedProtocol]?.passed ? 'Passed' : 'Not passed'}
</p>
      </p>

      <button
  onClick={() => setActivePage('Experiments')}
  className="mt-7 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
>
  Back to Experiments
</button>
    </div>
  </>
) : !selectedProtocol ? (

            <>
              {/* DASHBOARD */}
              <section className="mb-8">
                <h3 className="text-2xl font-bold">
                  Welcome to your Training Lab
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Configure, simulate and monitor PC interfacing experiments.
                </p>
              </section>

              <section className="grid grid-cols-3 gap-5">
                <div className="rounded-2xl bg-white p-6 shadow-sm">
                  <p className="text-sm text-slate-500">Available Protocols</p>
                  <h3 className="mt-3 text-3xl font-bold">05</h3>
                </div>

                <div className="rounded-2xl bg-white p-6 shadow-sm">
                  <p className="text-sm text-slate-500">Completed Experiments</p>
                  <h3 className="mt-3 text-3xl font-bold">00</h3>
                </div>

                <div className="rounded-2xl bg-white p-6 shadow-sm">
                  <p className="text-sm text-slate-500">Hardware Connection</p>
                  <h3 className="mt-3 text-xl font-bold text-amber-600">
                    Disconnected
                  </h3>
                </div>
              </section>
              <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
  <div className="mb-6">
    <h3 className="text-lg font-bold text-slate-900">
      Transmitted vs. Received Data
    </h3>
    <p className="mt-1 text-sm text-slate-500">
      Sample communication activity (illustrative data)
    </p>
  </div>

  <div className="h-72 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={communicationData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="time" />
        <YAxis />
        <Tooltip />
        <Line
          type="monotone"
          dataKey="transmitted"
          stroke="#2563eb"
          strokeWidth={3}
          name="Transmitted"
        />
        <Line
          type="monotone"
          dataKey="received"
          stroke="#16a34a"
          strokeWidth={3}
          name="Received"
        />
      </LineChart>
    </ResponsiveContainer>
  </div>

  <p className="mt-3 text-xs text-slate-400">
Preview values only — no real hardware or Proteus simulation data is connected.
  </p>
</section>
<section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
  <div className="mb-6">
    <h3 className="text-lg font-bold text-slate-900">
      Protocol Usage
    </h3>
    <p className="mt-1 text-sm text-slate-500">
      Number of experiments per protocol (sample data)
    </p>
  </div>

  <div className="h-72 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={protocolUsageData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="protocol" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Bar
          dataKey="experiments"
          fill="#2563eb"
          name="Experiments"
          radius={[6, 6, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  </div>

  <p className="mt-3 text-xs text-slate-400">
    Preview values only — these are not actual experiment records.
  </p>
</section>
<section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
  <div className="mb-6">
    <h3 className="text-lg font-bold text-slate-900">
      Experiment Results
    </h3>
    <p className="mt-1 text-sm text-slate-500">
      Distribution of completed experiment outcomes
    </p>
  </div>

  <div className="h-72 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={resultSummaryData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="status" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Bar
          dataKey="count"
          fill="#2563eb"
          name="Experiments"
          radius={[6, 6, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  </div>

  <p className="mt-3 text-xs text-slate-400">
    Based on saved PASS, FAIL and FAULT records. SIMULATION records are excluded.
  </p>
</section>


              <section className="mt-10">
                <h3 className="text-lg font-bold">
                  Communication Protocols
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Select a protocol to start configuring your experiment.
                </p>

                <div className="mt-5 grid grid-cols-3 gap-5">
                  {protocols.map((protocol) => (
                    <button
                      key={protocol.name}
                     onClick={() => {
  console.log('Clicked protocol:', protocol.name)
  setSelectedProtocol(protocol.name)
  localStorage.setItem('selectedProtocol', protocol.name)
}}
                      className="group rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-blue-400 hover:shadow-md"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl font-bold text-blue-700">
                        {protocol.icon}
                      </div>

                      <h4 className="mt-5 text-lg font-bold">
                        {protocol.name}
                      </h4>

                      <p className="mt-2 text-sm text-slate-500">
                        {protocol.description}
                      </p>

                      <p className="mt-6 text-sm font-semibold text-blue-600 group-hover:text-blue-800">
                        Configure Experiment →
                      </p>
                    </button>
                  ))}
                </div>
              </section>
            </>
          ) : (
            <>
              {/* EXPERIMENT PAGE */}
              <button
                onClick={() => setSelectedProtocol('')}
                className="mb-6 text-sm font-semibold text-blue-600 hover:text-blue-800"
              >
                ← Back to Dashboard
              </button>

              <section className="mb-8">
                <h3 className="text-2xl font-bold">
                  {selectedProtocol} Configuration
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Configure the communication parameters before starting the experiment.
                </p>
              </section>

              {isUART ? (
                <div className="grid grid-cols-3 gap-6">

                  {/* CONFIGURATION FORM */}
                  <div className="col-span-2 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
                    <h4 className="text-lg font-bold">
                      UART Communication Settings
                    </h4>

                    <p className="mt-1 text-sm text-slate-500">
                      Select the required serial communication parameters.
                    </p>

                    <div className="mt-7 grid grid-cols-2 gap-6">

                      <label className="block">
                        <span className="text-sm font-semibold">Baud Rate</span>
                        <select
                          value={baudRate}
                          onChange={(e) => setBaudRate(e.target.value)}
                          className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 outline-none focus:border-blue-500"
                        >
                          <option value="9600">9600</option>
                          <option value="19200">19200</option>
                          <option value="38400">38400</option>
                          <option value="57600">57600</option>
                          <option value="115200">115200</option>
                        </select>
                      </label>

                      <label className="block">
                        <span className="text-sm font-semibold">Data Bits</span>
                        <select
                          value={dataBits}
                          onChange={(e) => setDataBits(e.target.value)}
                          className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 outline-none focus:border-blue-500"
                        >
                          <option value="7">7 Bits</option>
                          <option value="8">8 Bits</option>
                        </select>
                      </label>

                      <label className="block">
                        <span className="text-sm font-semibold">Parity</span>
                        <select
                          value={parity}
                          onChange={(e) => setParity(e.target.value)}
                          className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 outline-none focus:border-blue-500"
                        >
                          <option value="None">None</option>
                          <option value="Even">Even</option>
                          <option value="Odd">Odd</option>
                        </select>
                      </label>

                      <label className="block">
                        <span className="text-sm font-semibold">Stop Bits</span>
                        <select
                          value={stopBits}
                          onChange={(e) => setStopBits(e.target.value)}
                          className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 outline-none focus:border-blue-500"
                        >
                          <option value="1">1 Stop Bit</option>
                          <option value="2">2 Stop Bits</option>
                        </select>
                      </label>

                    </div>

                    <div className="mt-8 rounded-xl bg-blue-50 p-4">
                      <p className="text-sm font-semibold text-blue-900">
                        Configuration Summary
                      </p>
                      <p className="mt-2 text-sm text-blue-800">
                        {baudRate} baud · {dataBits} data bits · {parity} parity · {stopBits} stop bit(s)
                      </p>
                    </div>

                  <button
  onClick={() => {
    const configuration = {
      baudRate,
      dataBits,
      parity,
      stopBits,
    }

    localStorage.setItem('uartConfiguration', JSON.stringify(configuration))

    alert('UART configuration saved successfully!')
  }}
  className="mt-7 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
>
  Save Configuration
</button>

                  </div>

                  {/* INFORMATION PANEL */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h4 className="font-bold">About UART</h4>
                    <p className="mt-3 text-sm leading-6 text-slate-500">
                      UART stands for Universal Asynchronous Receiver/Transmitter.
                      It enables serial data communication between devices.
                    </p>

                    <div className="mt-6 border-t border-slate-100 pt-5">
                      <p className="text-sm font-semibold">Communication Type</p>
                      <p className="mt-2 text-sm text-slate-500">
                        Asynchronous Serial
                      </p>
                    </div>

                    <div className="mt-5 border-t border-slate-100 pt-5">
                      <p className="text-sm font-semibold">Main Signals</p>
                      <p className="mt-2 text-sm text-slate-500">
                        TX – Transmit Data
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        RX – Receive Data
                      </p>
                    </div>

                    <div className="mt-5 rounded-lg bg-amber-50 p-3">
                      <p className="text-xs leading-5 text-amber-800">
                        Settings are currently stored in the frontend only.
                        No physical hardware is connected.
                      </p>
                    </div>
                  </div>

                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                  <h4 className="text-lg font-bold">
                    {selectedProtocol} Experiment
                  </h4>
                  <p className="mt-3 text-sm text-slate-500">
                    The {selectedProtocol} configuration page will be developed in a later stage.
                  </p>
                  <button
                    onClick={() => setSelectedProtocol('')}
                    className="mt-6 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
                  >
                    Back to Protocols
                  </button>
                </div>
              )}
            </>
          )}

          <footer className="mt-12 border-t border-slate-200 pt-5 text-center text-xs text-slate-400">
            Virtual Training Kit for PC Interfacing Experiments
          </footer>

        </div>
      </main>
    </div>
  )
}

export default App
