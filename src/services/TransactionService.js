import { db } from "@/firebase";
import {
  doc,
  collection,
  getDocs,
  updateDoc,
  addDoc,
  deleteDoc,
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

export const getTransactionsForThisMonth = async (filteredDate) => {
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

      var startOfTheMonth = new Date(
        filteredDate.getFullYear(),
        filteredDate.getMonth(),
        1
      );
      var endOfTheMonth = new Date(
        filteredDate.getFullYear(),
        filteredDate.getMonth() + 1,
        0,
        23,
        59,
        59
      );

      var filtredTrans = transactions.filter((tran) => {
        const tempDate = tran.date.toDate();
        return tempDate >= startOfTheMonth && tempDate <= endOfTheMonth;
      });

      return { success: true, transactions: filtredTrans };
    }
    return { success: false, transactions: null };
  } catch (error) {
    console.log("Error fetching transactions", error);
    return { success: false, transactions: null };
  }
};

export const getTotalAmtByCategory = async () => {
  try {
    const user = JSON.parse(localStorage.getItem("userData") || "{}");
    if (user) {
      const userDocRef = doc(db, "users", user.id);
      const transactionCollectionRef = collection(userDocRef, "Transactions");
      const transactionSnapshot = await getDocs(transactionCollectionRef);
      const sumByTypeArray = {};

      transactionSnapshot.forEach((doc) => {
        const transaction = doc.data();
        const { category_description, amount } = transaction;

        // Sum amounts by category
        if (!sumByTypeArray[category_description]) {
          sumByTypeArray[category_description] = 0;
        }
        sumByTypeArray[category_description] += amount;
      });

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
