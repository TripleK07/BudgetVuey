import { db } from "@/firebase";
import {
  doc,
  collection,
  getDocs,
  updateDoc,
  addDoc,
  deleteDoc,
  Timestamp,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { getCurrentUserInfo } from "@/helper/auth";

//fetch all
export const getAllTransactionService = async () => {
  try {
    const user = getCurrentUserInfo();
    if (user) {
      const userDocRef = doc(db, "users", user.id);
      const transactionCollectionRef = collection(userDocRef, "Transactions");
      const transactionSnapshot = await getDocs(transactionCollectionRef);

      var transactions = transactionSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      return { success: true, transactions: transactions };
    }
    return { success: false, transactions: null };
  } catch (error) {
    console.log("Error fetching transactions", error);
  }
};

export const getTransactionsByDateRange = async (from, to) => {
  try {
    const user = getCurrentUserInfo();
    if (user) {
      const userDocRef = doc(db, "users", user.id);
      const transactionCollectionRef = collection(userDocRef, "Transactions");
      const transactionSnapshot = await getDocs(transactionCollectionRef);

      var transactions = transactionSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      var filtredTrans = transactions.filter((tran) => {
        const tempDate = tran.date.toDate();
        return tempDate >= from.setHours(0, 0, 0, 0) && tempDate <= to.setHours(23, 59, 59, 999);
      });

      return { success: true, transactions: filtredTrans };
    }
    return { success: false, transactions: null };
  } catch (error) {
    console.log("Error fetching transactions", error);
    return { success: false, transactions: null };
  }
};

export const getTotalAmtByCategory = async (from, to) => {
  try {
    const user = JSON.parse(localStorage.getItem("userData") || "{}");
    if (user) {
      const userDocRef = doc(db, "users", user.id);
      const transactionCollectionRef = collection(userDocRef, "Transactions");
      const transactionSnapshot = await getDocs(transactionCollectionRef);
      const sumByTypeArray = {};

      transactionSnapshot.forEach((doc) => {
        const transaction = doc.data();
        const { category_description, amount, date } = transaction;

        if(date.toDate() >= from && date.toDate() <= to){
          // Sum amounts by category
          if (!sumByTypeArray[category_description]) {
            sumByTypeArray[category_description] = 0;
          }
            sumByTypeArray[category_description] += amount;
        }
      });

      console.log(sumByTypeArray)

      return { success: true, transactionByCategory: sumByTypeArray };
    }
  } catch (error) {
    console.error("Error deleting transaction: ", error);
    return { success: false, transactionByCategory: null };
  }
};

export const getTotalExpenseByCategoryForThisMonth = async (filteredDate) => {
  try {
    const user = JSON.parse(localStorage.getItem("userData") || "{}");
    if (user) {
      const userDocRef = doc(db, "users", user.id);
      const transactionCollectionRef = collection(userDocRef, "Transactions");
      const transactionSnapshot = await getDocs(transactionCollectionRef);
      const sumByTypeArray = {};

      transactionSnapshot.forEach((doc) => {
        const transaction = doc.data();
        const { category_description, amount, date, category_type } =
          transaction;

        if (
          date.toDate().getFullYear() === filteredDate.getFullYear() &&
          date.toDate().getMonth() === filteredDate.getMonth() &&
          category_type.toLowerCase() === "expense"
        ) {
          if (!sumByTypeArray[category_description]) {
            sumByTypeArray[category_description] = 0;
          }
          sumByTypeArray[category_description] += amount;
        }
      });

      return { success: true, transactionByCategory: sumByTypeArray };
    }
  } catch (error) {
    console.error("Error deleting transaction: ", error);
    return { success: false, transactionByCategory: null };
  }
};

export const getTotalExpenseByPaymentTypeForThisMonth = async (
  filteredDate
) => {
  try {
    const user = JSON.parse(localStorage.getItem("userData") || "{}");
    if (user) {
      const userDocRef = doc(db, "users", user.id);
      const transactionCollectionRef = collection(userDocRef, "Transactions");
      const transactionSnapshot = await getDocs(transactionCollectionRef);
      const sumByTypeArray = {};

      transactionSnapshot.forEach((doc) => {
        const transaction = doc.data();
        const { payment_type_name, amount, date, category_type } = transaction;

        if (
          date.toDate().getFullYear() === filteredDate.getFullYear() &&
          date.toDate().getMonth() === filteredDate.getMonth() &&
          category_type.toLowerCase() === "expense"
        ) {
          if (!sumByTypeArray[payment_type_name]) {
            sumByTypeArray[payment_type_name] = 0;
          }
          sumByTypeArray[payment_type_name] += amount;
        }
      });

      return { success: true, transactionByCategory: sumByTypeArray };
    }
  } catch (error) {
    console.error("Error deleting transaction: ", error);
    return { success: false, transactionByCategory: null };
  }
};

export const getTotalTransForMonth = async (year, month, categoryType = 'Expense') => {
  try {
    const user = JSON.parse(localStorage.getItem("userData") || "{}");
    if (user) {

      const startOfMonth = new Date(year, month - 1, 1);  // First day of the month
      const endOfMonth = new Date(year, month, 0);        // Last day of the month
      
      // Firestore's Timestamp object
      const startTimestamp = Timestamp.fromDate(startOfMonth);
      const endTimestamp = Timestamp.fromDate(endOfMonth);

      // Firestore query to filter by category and date range
      const transactionsQuery = query(
        collection(db, 'users', user.id, 'Transactions'),
        where('date', '>=', startTimestamp),
        where('date', '<=', endTimestamp),
        where('category_type', '==', categoryType),
        orderBy('date')
      );

      const querySnapshot = await getDocs(transactionsQuery);
      let totalAmount = 0;

      querySnapshot.forEach((doc) => {
        const transaction = doc.data();
        totalAmount += transaction.amount;  // Sum the amount
      });

      return totalAmount; 
    }
    else{
  
    }
  }catch(error){
    console.error("Error fetching transactions: ", error);
    return { success: false, transactions: null };
  }
}

//upsert to firebase
export const upsertTransactionService = async (newTransaction) => {
  // separate id not to duplicate id property in firebase using ...newTransaction
  const { id, ...transactionWithoutId } = newTransaction;

  try {
    const user = JSON.parse(localStorage.getItem("userData") || "{}");
    if (user) {
      if (id) {
        // Update item
        const transactionDocRef = doc(db, "users", user.id, "Transactions", id);
        await updateDoc(transactionDocRef, {
          ...transactionWithoutId,
          last_updated_date: new Date(),
          last_updated_by: user.id,
        });
      } else {
        // Add a new item to the collection
        const transactionDocRef = collection(
          db,
          "users",
          user.id,
          "Transactions"
        );
        await addDoc(transactionDocRef, {
          ...transactionWithoutId,
          created_date: new Date(),
          created_by: user.id,
          last_updated_date: new Date(),
          last_updated_by: user.id,
        });
      }
    }
  } catch (error) {
    console.error("Error processing transaction: ", error);
  }
};

//delete
export const deleteTransactionService = async (tran_id) => {
  try {
    const user = JSON.parse(localStorage.getItem("userData") || "{}");
    if (user) {
      const tranRefDoc = doc(db, "users", user.id, "Transactions", tran_id);
      await deleteDoc(tranRefDoc);
      return { success: true, transactions: null };
    }
  } catch (error) {
    console.error("Error deleting transaction: ", error);
    return { success: false, transactions: null };
  }
};
