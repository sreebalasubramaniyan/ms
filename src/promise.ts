function orderPizza(isopen: boolean): Promise<string> {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
        if(isopen){
            resolve("Here is your pizza");
        }
        else{
            reject("Sorry, the pizza shop is closed");
        }
        }, 2000);
    });    
}

async function eatDinner(){
    console.log("1. Ordering pizza");
    const pizz = await orderPizza(false);

    console.log("2. Eating: ", pizz);

}

// eat dinner safely
async function eatDinnerSafely() {
  try {
    console.log("1. Ordering pizza...");
    const pizza = await orderPizza(false); // This will reject!
    console.log("2. Eating:", pizza);      // Skipped because it failed
  } catch (error) {
    console.log("2. Oh no! Backup plan: making Maggi. Reason:", error);
  }
}

eatDinnerSafely();
