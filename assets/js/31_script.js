'use strict'
// Data
let account1 = {
    owner: 'Jonas Schmedtmann',
    movements: [200, 450, -400, 3000, -650, -130, 70, 1300],
    interestRate: 1.2, // %
    pin: 1111,
    type: 'premium',
}

let account2 = {
    owner: 'Jessica Davis',
    movements: [5000, 3400, -150, -790, -3210, -1000, 8500, -30],
    interestRate: 1.5,
    pin: 2222,
    type: 'standard',
}

let account3 = {
    owner: 'Steven Thomas Williams',
    movements: [200, -200, 340, -300, -20, 50, 400, -460],
    interestRate: 0.7,
    pin: 3333,
    type: 'premium',
}

let account4 = {
    owner: 'Sarah Smith',
    movements: [430, 1000, 700, 50, 90],
    interestRate: 1,
    pin: 4444,
    type: 'basic',
}

let accounts = [account1, account2, account3, account4]

// Elements
let labelWelcome = document.querySelector('.welcome')
let labelDate = document.querySelector('.date')
let labelBalance = document.querySelector('.balance__value')
let labelSumIn = document.querySelector('.summary__value--in')
let labelSumOut = document.querySelector('.summary__value--out')
let labelSumInterest = document.querySelector('.summary__value--interest')
let labelTimer = document.querySelector('.timer')

let containerApp = document.querySelector('.app')
let containerMovements = document.querySelector('.movements')

let btnLogin = document.querySelector('.login__btn')
let btnTransfer = document.querySelector('.form__btn--transfer')
let btnLoan = document.querySelector('.form__btn--loan')
let btnClose = document.querySelector('.form__btn--close')
let btnSort = document.querySelector('.btn--sort')

let inputLoginUsername = document.querySelector('.login__input--user')
let inputLoginPin = document.querySelector('.login__input--pin')
let inputTransferTo = document.querySelector('.form__input--to')
let inputTransferAmount = document.querySelector('.form__input--amount')
let inputLoanAmount = document.querySelector('.form__input--loan-amount')
let inputCloseUsername = document.querySelector('.form__input--user')
let inputClosePin = document.querySelector('.form__input--pin')

// Functions
let displayMovements = function (movements, sort = false) {
    containerMovements.innerHTML = ''

    let movs = sort ? movements.slice().sort((a, b) => a - b) : movements

    movs.forEach(function (mov, i) {
        let type = mov > 0 ? 'deposit' : 'withdrawal'

        let html = `
      <div class="movements__row">
        <div class="movements__type movements__type--${type}">${i + 1
            } ${type}</div>
        <div class="movements__value">${mov}€</div>
      </div>
    `

        containerMovements.insertAdjacentHTML('afterbegin', html)
    })
}

let calcDisplayBalance = function (acc) {
    acc.balance = acc.movements.reduce((acc, mov) => acc + mov, 0)
    labelBalance.textContent = `${acc.balance}€`
}

let calcDisplaySummary = function (acc) {
    let incomes = acc.movements
        .filter(mov => mov > 0)
        .reduce((acc, mov) => acc + mov, 0)
    labelSumIn.textContent = `${incomes}€`

    let out = acc.movements
        .filter(mov => mov < 0)
        .reduce((acc, mov) => acc + mov, 0)
    labelSumOut.textContent = `${Math.abs(out)}€`

    let interest = acc.movements
        .filter(mov => mov > 0)
        .map(deposit => (deposit * acc.interestRate) / 100)
        .filter((int, i, arr) => {
            // console.log(arr)
            return int >= 1
        })
        .reduce((acc, int) => acc + int, 0)
    labelSumInterest.textContent = `${interest}€`
}

let createUsernames = function (accs) {
    accs.forEach(function (acc) {
        acc.username = acc.owner
            .toLowerCase()
            .split(' ')
            .map(name => name[0])
            .join('')
    })
}
createUsernames(accounts)

let updateUI = function (acc) {
    // Display movements
    displayMovements(acc.movements)

    // Display balance
    calcDisplayBalance(acc)

    // Display summary
    calcDisplaySummary(acc)
}

///////////////////////////////////////
// Event handlers
let currentAccount

btnLogin.addEventListener('click', function (e) {
    // Prevent form from submitting
    e.preventDefault()

    currentAccount = accounts.find(
        acc => acc.username === inputLoginUsername.value
    )
    console.log(currentAccount)

    if (currentAccount?.pin === Number(inputLoginPin.value)) {
        // Display UI and message
        labelWelcome.textContent = `Welcome back, ${currentAccount.owner.split(' ')[0]
            }`
        containerApp.style.opacity = 1

        // Clear input fields
        inputLoginUsername.value = inputLoginPin.value = ''
        inputLoginPin.blur()

        // Update UI
        updateUI(currentAccount)
    }
})

btnTransfer.addEventListener('click', function (e) {
    e.preventDefault()
    let amount = Number(inputTransferAmount.value)
    let receiverAcc = accounts.find(
        acc => acc.username === inputTransferTo.value
    )
    inputTransferAmount.value = inputTransferTo.value = ''

    if (
        amount > 0 &&
        receiverAcc &&
        currentAccount.balance >= amount &&
        receiverAcc?.username !== currentAccount.username
    ) {
        // Doing the transfer
        currentAccount.movements.push(-amount)
        receiverAcc.movements.push(amount)

        // Update UI
        updateUI(currentAccount)
    }
})

btnLoan.addEventListener('click', function (e) {
    e.preventDefault()

    let amount = Number(inputLoanAmount.value)

    if (amount > 0 && currentAccount.movements.some(mov => mov >= amount * 0.1)) {
        // Add movement
        currentAccount.movements.push(amount)

        // Update UI
        updateUI(currentAccount)
    }
    inputLoanAmount.value = ''
})

btnClose.addEventListener('click', function (e) {
    e.preventDefault()

    if (
        inputCloseUsername.value === currentAccount.username &&
        Number(inputClosePin.value) === currentAccount.pin
    ) {
        let index = accounts.findIndex(
            acc => acc.username === currentAccount.username
        )
        console.log(index)
        // .indexOf(23)

        // Delete account
        accounts.splice(index, 1)

        // Hide UI
        containerApp.style.opacity = 0
    }

    inputCloseUsername.value = inputClosePin.value = ''
})

let sorted = false
btnSort.addEventListener('click', function (e) {
    e.preventDefault()
    displayMovements(currentAccount.movements, !sorted)
    sorted = !sorted
})
