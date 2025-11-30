//check time with same timezone
const openTime = new Date("2025-11-19T12:00:00")
const closeTime = new Date("2025-11-02T12:00:00")
const mybookingTime = new Date("2025-11-01T15:50:01")

if (mybookingTime >= openTime && mybookingTime <= closeTime) {
    console.log('valid booking time')
} else {
    console.log('invalid booking time')
}