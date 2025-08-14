const {test, expect} = require('@playwright/test');
const storage = require('../storageState.json');
const {login}=require('../pageObjects/login');
const input = require('../testDataFiles/Credentials.json');

let data;

//to get the standard parameters list and min & max possible values of parameters
//get login session id & bearer token from the current storageState
const Login_Session = storage.origins[0].localStorage.filter(item1=>item1.name=="Login_Session_Id");
const Session_Id1=Login_Session[0].value;
const Session_Id = Session_Id1.slice(1,Session_Id1.length-1);
const token1 = storage.origins[0].localStorage.filter(item2=>item2.name=="tokenInfo");
const token2 = token1[0].value;
const BEARER_TOKEN = token2.slice(17,337);


test.beforeAll('get standard parameters of institution',async({request})=>{
    const baseURI = "https://api.cura.cx/api/ParameterSettings/ViewEditProtocolParameters";
    const query_params = {
        Unitgroup_Type : 1,
        Id : 68,
        Login_Session_Id : Session_Id
    };
    const uri = `${baseURI}?${new URLSearchParams(query_params).toString()}`;
    const response = await request.get(uri, {
      headers: {
        'Authorization': `Bearer ${BEARER_TOKEN}` // This is how you pass the bearer token
      }
    });
    const responseBody = await response.json();
    //console.log('Secured API Response Body:', responseBody);

    data = [];

    responseBody.forEach(item => {
      if(item.Parameter_Name!=="Step Count"&&item.Parameter_Name!=="Workout"&&item.Parameter_Name!=="Calories Expended"&&item.Parameter_Name!=="Sleeping"){
        if(item.Max_Possible>0&&item.Min_Possible>0){
        data.push({
          Parameter_Name: item.Parameter_Name,
          Max_Possible: item.Max_Possible,
          Min_Possible: item.Min_Possible
        });
        }
      }
    })
    //console.log(data);


})

test('add entry for all vitals', async ({page})=>
    {
      console.log(data);
    const Email = input.username.PAT;
    const Password = input.password.PAT;

    const LoginClass = new login(page);
    await LoginClass.PageURL();
    await LoginClass.EmailLogin(Email, Password);
    await page.waitForLoadState('networkidle');
    //await page.locator(".nav-pills li a").nth(9).click();
    await page.pause();
    //let value = [70,100,80,37,84,90,20,84,180,30,60];

    for(let i=0;i<11;i++){
      try{await page.locator(".nav-pills li a").nth(9).click();
      await page.locator('a.btn').click();
      await page.locator('.ng-arrow-wrapper').nth(0).click();
      const paraName1 = await page.locator('.ng-option').nth(i).textContent();
      const paraName = paraName1.trim();
      console.log(paraName);
      await page.locator('.ng-option').nth(i).click();
      let filterData = data.filter(dataPar=>dataPar.Parameter_Name === paraName);
      //max_possible
      const paraValue1 = filterData[0].Max_Possible;
      const paraValue2 = paraValue1+1;
      const paraValue = paraValue2.toString();
      console.log(paraValue);
      await page.locator('.ng-arrow-wrapper').nth(1).click();
      await page.locator('.ng-option').nth(0).click();
      const valueField = await page.getByPlaceholder('Value');
      await valueField.fill(paraValue);
      await page.locator('button.btn-lg').nth(1).click();
      const tstMsg1 = await LoginClass.toastDetail.textContent();
      await expect(tstMsg1).toEqual(paraName+' value cannot be greater than '+paraValue1);
      await page.locator('.p-toast-icon-close-icon').click();
      await expect(LoginClass.toastDetail).toBeHidden();

      //min_possible
      await valueField.fill('');
      const paraValue3 = filterData[0].Min_Possible;
      const paraValue4 = paraValue3-1;
      const paraValue5 = paraValue4.toString();
      console.log(paraValue5);
      await valueField.fill(paraValue5);
      await page.locator('button.btn-lg').nth(1).click();
      const tstMsg2 = await LoginClass.toastDetail.textContent();
      await expect(tstMsg2).toEqual(paraName+' value cannot be less than '+paraValue3);
      await page.locator('.p-toast-icon-close-icon').click();
      await expect(LoginClass.toastDetail).toBeHidden();
      await page.locator('button.btn-lg').nth(0).click();
      await page.reload();
      await page.waitForLoadState("networkidle");
      }
      catch(error){
        console.log(i+"not created");
      }
    }

    await page.pause();


    })